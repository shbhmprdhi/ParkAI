"use client";
import {useState} from "react";
import {feePaise} from "../../shared/parking/rules";

type Session = {id:string;vehicle:string;entry:number;rate:number;status:"active"|"exit_pending"|"closed";fee?:number;paidAt?:number;closedAt?:number};
const demoVehicles = ["DEMO-001","DEMO-002","DEMO-003","DEMO-004","DEMO-005"];
const money=(p:number)=>new Intl.NumberFormat("en-IN",{style:"currency",currency:"INR"}).format(p/100);
export function DemoPos(){
  const [sessions,setSessions]=useState<Session[]>([]);
  const [vehicle,setVehicle]=useState(demoVehicles[0]);
  const [rate,setRate]=useState(3000);
  const [selected,setSelected]=useState("");
  const [quote,setQuote]=useState<{id:string;at:number;fee:number}|null>(null);
  const [notice,setNotice]=useState("");
  const active=sessions.filter(s=>s.status!=="closed");
  const current=sessions.find(s=>s.id===selected);
  const total=sessions.reduce((sum,s)=>sum+(s.fee??0),0);
  function enter(){
    if(active.some(s=>s.vehicle===vehicle)){setNotice("This demo vehicle already has an open session.");return;}
    const id=crypto.randomUUID(),entry=Date.now();
    setSessions(old=>old.some(s=>s.vehicle===vehicle&&s.status!=="closed")?old:[{id,vehicle,entry,rate,status:"active"},...old]);
    setSelected(id);setQuote(null);setNotice("Demo entry confirmed. Ticket ID: "+id);
  }
  function calculate(){
    if(!current||current.status!=="active")return;
    const at=Date.now();
    try{setQuote({id:current.id,at,fee:feePaise(current.entry,at,current.rate,0,-1)});setNotice("Quote ready. No payment recorded yet.");}
    catch{setNotice("Invalid time or tariff; checkout blocked.");setQuote(null);}
  }
  function settle(){
    if(!quote||!current||quote.id!==current.id||current.status!=="active")return;
    const saved=quote;
    setSessions(old=>old.map(s=>s.id===saved.id&&s.status==="active"?{...s,status:"exit_pending",fee:saved.fee,paidAt:Date.now()}:s));
    setQuote(null);setNotice("Demo settlement recorded. Confirm physical passage separately.");
  }
  function close(){
    if(!current||current.status!=="exit_pending")return;
    const now=Date.now();
    if(now<(current.paidAt??now)){setNotice("Device clock changed; passage confirmation blocked.");return;}
    setSessions(old=>old.map(s=>s.id===current.id&&s.status==="exit_pending"?{...s,status:"closed",closedAt:now}:s));
    setNotice("Demo exit confirmed. Session closed.");
  }
  return <div className="pos-demo">
    <div className="notice" role="status">DEMO ONLY · Synthetic vehicle IDs · In-memory records reset on refresh or leaving this view. No real data, sync, payment or gate control.</div>
    <div className="metrics"><article><span>Open demo sessions</span><strong>{active.length}</strong></article><article><span>Recorded demo cash</span><strong>{money(total)}</strong></article></div>
    <div className="bento">
      <section className="panel"><div className="eyebrow">DEMO ENTRY</div><h2>New ticket</h2>
        <label>Sample vehicle<select value={vehicle} onChange={e=>setVehicle(e.target.value)}>{demoVehicles.map(v=><option key={v}>{v}</option>)}</select></label>
        <label>Tariff<select value={rate} onChange={e=>setRate(Number(e.target.value))}><option value={0}>Free parking</option><option value={3000}>₹30 per started hour</option><option value={5000}>₹50 per started hour</option></select></label>
        <button className="primary" onClick={enter}>Confirm demo entry</button>
      </section>
      <section className="panel"><div className="eyebrow">DEMO CHECKOUT</div><h2>Settlement & passage</h2>
        <label>Session<select value={selected} onChange={e=>{setSelected(e.target.value);setQuote(null)}}><option value="">Select ticket</option>{sessions.map(s=><option value={s.id} key={s.id}>{s.vehicle} · {s.id.slice(0,8)} · {s.status}</option>)}</select></label>
        {current&&<><p>Entry: {new Date(current.entry).toLocaleString("en-IN")}</p><p>Tariff: {money(current.rate)} / started hour</p><p className="ticket-id">Ticket {current.id}</p>
          {current.status==="active"&&<><button className="quiet" onClick={calculate}>Calculate fee</button>{quote?.id===current.id&&<><h2>{money(quote.fee)}</h2><button className="primary" onClick={settle}>{quote.fee===0?"Record free settlement":"Record demo cash"}</button></>}</>}
          {current.status==="exit_pending"&&<><p>Settlement recorded: {money(current.fee??0)}</p><button className="primary" onClick={close}>Confirm demo exit</button></>}
          {current.status==="closed"&&<p>Closed · {money(current.fee??0)} settled</p>}
        </>}
      </section>
      <section className="panel activity"><div className="eyebrow">DEMO HISTORY</div><h2>Session ledger</h2>{notice&&<p role="status">{notice}</p>}{sessions.length===0?<p>No demo sessions yet.</p>:<div className="ledger">{sessions.map(s=><button key={s.id} className="ledger-row" onClick={()=>{setSelected(s.id);setQuote(null)}}><span>{s.vehicle}<small>{s.id.slice(0,8)} · {new Date(s.entry).toLocaleTimeString("en-IN")}</small></span><span>{s.status.replace("_"," ")}</span><span>{s.fee===undefined?"—":money(s.fee)}</span></button>)}</div>}</section>
    </div>
  </div>;
}
