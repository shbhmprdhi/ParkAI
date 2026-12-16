import {feePaise} from "../../shared/parking/rules.ts";

export const vehicles = Array.from({length:12},(_,i)=>"DEMO-"+String(i+1).padStart(3,"0"));
export const capacity=12;
export type Tariff={rate:number;grace:number;cap:number};
export type Session={id:string;vehicle:string;entry:number;tariff:Tariff;status:"active"|"exit_pending"|"closed";fee?:number;quotedAt?:number;paidAt?:number;closedAt?:number};
export type Quote={id:string;at:number;fee:number};
export type Ledger={version:1;sessions:Session[]};
export const emptyLedger=():Ledger=>({version:1,sessions:[]});
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const time=(v:unknown):v is number=>typeof v==="number"&&Number.isSafeInteger(v)&&v>=0;
const validTariff=(t:Tariff)=>[0,3000,5000].includes(t.rate)&&[0,10,15].includes(t.grace)&&[-1,10000,20000].includes(t.cap);
export function enter(ledger:Ledger,id:string,vehicle:string,entry:number,tariff:Tariff):Ledger {
  if(!uuid.test(id)||!vehicles.includes(vehicle)||!time(entry)||!validTariff(tariff))throw Error("Invalid demo entry.");
  if(ledger.sessions.length>=500)throw Error("Demo ledger is full. Reset test records before continuing.");
  if(ledger.sessions.some(s=>s.id===id||s.vehicle===vehicle&&s.status!=="closed"))throw Error("Duplicate ticket or open vehicle session.");
  if(ledger.sessions.filter(s=>s.status!=="closed").length>=capacity)throw Error("Demo capacity reached.");
  return {...ledger,sessions:[{id,vehicle,entry,tariff:{rate:tariff.rate,grace:tariff.grace,cap:tariff.cap},status:"active"},...ledger.sessions]};
}
function get(ledger:Ledger,id:string){const s=ledger.sessions.find(x=>x.id===id);if(!s)throw Error("Ticket not found.");return s;}
function replace(ledger:Ledger,s:Session):Ledger{return {...ledger,sessions:ledger.sessions.map(x=>x.id===s.id?s:x)};}
export function quote(ledger:Ledger,id:string,at:number):Quote {
  const s=get(ledger,id);
  if(s.status!=="active")throw Error("Only an active ticket can be quoted.");
  return {id,at,fee:feePaise(s.entry,at,s.tariff.rate,s.tariff.grace,s.tariff.cap)};
}
export function settle(ledger:Ledger,q:Quote,at:number):Ledger {
  const s=get(ledger,q.id);
  if(!time(at)||at<q.at||at-q.at>300000)throw Error("Quote expired or clock changed. Calculate again.");
  if(quote(ledger,q.id,q.at).fee!==q.fee)throw Error("Fee mismatch.");
  return replace(ledger,{...s,status:"exit_pending",fee:q.fee,quotedAt:q.at,paidAt:at});
}
export function close(ledger:Ledger,id:string,at:number):Ledger {
  const s=get(ledger,id);
  if(s.status!=="exit_pending"||!time(at)||s.paidAt===undefined||at<s.paidAt)throw Error("Settlement or valid exit time required.");
  return replace(ledger,{...s,status:"closed",closedAt:at});
}
export function stats(ledger:Ledger){
  const active=ledger.sessions.filter(s=>s.status==="active").length;
  const pending=ledger.sessions.filter(s=>s.status==="exit_pending").length;
  return {active,pending,closed:ledger.sessions.length-active-pending,open:active+pending,available:capacity-active-pending,cash:ledger.sessions.reduce((n,s)=>n+(s.fee??0),0)};
}
export function filterSessions(ledger:Ledger,query:string,status:string){
  const q=query.trim().toUpperCase();
  return ledger.sessions.filter(s=>(status==="all"||s.status===status)&&(!q||s.vehicle.includes(q)||s.id.toUpperCase().includes(q)));
}
/** Only synthetic IDs, bounded known values and consistent state can enter browser storage. */
export function parseLedger(raw:string|null):Ledger {
  if(raw===null)return emptyLedger();
  if(raw.length>600000)throw Error("Demo storage exceeds limit.");
  const p=JSON.parse(raw) as Ledger;
  if(p?.version!==1||!Array.isArray(p.sessions)||p.sessions.length>500)throw Error("Invalid demo storage.");
  const reconstructed:Session[]=[];
  // Reconstruct each record independently; then validate cross-record uniqueness.
  for(const s of p.sessions){
    let out=enter(emptyLedger(),s.id,s.vehicle,s.entry,s.tariff);
    if(s.status==="exit_pending"||s.status==="closed"){
      if(s.fee===undefined||s.paidAt===undefined||s.quotedAt===undefined)throw Error("Incomplete settlement.");
      out=settle(out,{id:s.id,at:s.quotedAt,fee:s.fee},s.paidAt);
      if(s.status==="closed"){if(s.closedAt===undefined)throw Error("Incomplete exit.");out=close(out,s.id,s.closedAt);}
    }else if(s.status!=="active")throw Error("Invalid state.");
    reconstructed.push(out.sessions[0]);
  }
  if(new Set(reconstructed.map(s=>s.id)).size!==reconstructed.length)throw Error("Duplicate ticket.");
  const open=reconstructed.filter(s=>s.status!=="closed");
  if(open.length>capacity||new Set(open.map(s=>s.vehicle)).size!==open.length)throw Error("Duplicate open vehicle.");
  return {version:1,sessions:reconstructed};
}
