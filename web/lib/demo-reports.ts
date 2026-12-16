import type {Ledger} from "./demo-sessions.ts";
export const DEMO_STORAGE_KEY="parkai.demo.ledger.v1";
const istOffset=19800000, day=86400000;
export type DailyReport={date:string;entries:number;exits:number;cash:number;closedDurationMs:number};
export function demoReport(ledger:Ledger,now:number,days:7|30){
  if(!Number.isSafeInteger(now)||now<0||![7,30].includes(days))throw Error("Invalid reporting range");
  const today=Math.floor((now+istOffset)/day)*day-istOffset;
  const start=today-(days-1)*day;
  const buckets:DailyReport[]=Array.from({length:days},(_,i)=>({date:new Date(start+i*day+istOffset).toISOString().slice(0,10),entries:0,exits:0,cash:0,closedDurationMs:0}));
  const bucket=(t:number|undefined)=>{
    if(t===undefined||t<start||t>now)return undefined;
    return buckets[Math.floor((t-start)/day)];
  };
  for(const s of ledger.sessions){
    const e=bucket(s.entry);if(e)e.entries++;
    const p=bucket(s.paidAt);if(p)p.cash+=s.fee??0;
    const c=bucket(s.closedAt);if(c&&s.status==="closed"&&s.closedAt!==undefined){c.exits++;c.closedDurationMs+=s.closedAt-s.entry;}
  }
  const total=buckets.reduce((a,b)=>({entries:a.entries+b.entries,exits:a.exits+b.exits,cash:a.cash+b.cash,closedDurationMs:a.closedDurationMs+b.closedDurationMs}),{entries:0,exits:0,cash:0,closedDurationMs:0});
  return {buckets,...total,averageDurationMs:total.exits?Math.round(total.closedDurationMs/total.exits):null};
}
