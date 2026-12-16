"use client";
import {useEffect,useState} from "react";
import {emptyLedger,parseLedger} from "../lib/demo-sessions";
import type {Ledger} from "../lib/demo-sessions";
import {demoReport,DEMO_STORAGE_KEY} from "../lib/demo-reports";
const money=(p:number)=>new Intl.NumberFormat("en-IN",{style:"currency",currency:"INR"}).format(p/100);
export function DemoReports({openOperations}:{openOperations:()=>void}){
  const [ledger,setLedger]=useState<Ledger>(emptyLedger);
  const [now,setNow]=useState<number|null>(null);
  const [error,setError]=useState(false);
  const [days,setDays]=useState<7|30>(7);
  function refresh(){try{setLedger(parseLedger(sessionStorage.getItem(DEMO_STORAGE_KEY)));setError(false)}catch{setError(true)}finally{setNow(Date.now())}}
  useEffect(()=>{refresh()},[]);
  const report=now===null||error?null:demoReport(ledger,now,days);
  const max=report?Math.max(1,...report.buckets.flatMap(b=>[b.entries,b.exits])):1;
  return <div className="report-demo">
    <div className="notice">DEMO ONLY · Calculated from this browser tab's synthetic ledger. No real parking or synced Android records. Calendar dates in IST.</div>
    <div className="panelhead report-toolbar"><div className="range" aria-label="Reporting period"><button className="quiet" aria-pressed={days===7} onClick={()=>setDays(7)}>7 days</button><button className="quiet" aria-pressed={days===30} onClick={()=>setDays(30)}>30 days</button></div><button className="quiet" onClick={refresh}>Refresh report</button></div>
    {!report?<section className="panel"><p role="status">{error?"Demo ledger could not be read. Open Operations to review or reset it.":"Reading demo ledger…"}</p><button className="primary" onClick={openOperations}>Open operations</button></section>:<>
      <div className="metrics">{[{label:"Entries",value:report.entries},{label:"Confirmed exits",value:report.exits},{label:"Recorded cash",value:money(report.cash)},{label:"Mean closed stay",value:report.averageDurationMs===null?"—":Math.round(report.averageDurationMs/60000)+" min"}].map(m=><article key={m.label}><div className="metric-top">{m.label}</div><strong>{m.value}</strong><small>Selected period · demo</small></article>)}</div>
      <section className="panel"><div className="panelhead"><div><div className="eyebrow">TRAFFIC</div><h2>Entry & exit activity</h2></div><div className="report-legend"><span><i/>Entries</span><span><i/>Exits</span></div></div>
        <div className="traffic-chart" role="img" aria-label="Daily demo entries and exits. Exact values are listed below.">{report.buckets.map(b=><div className="chart-day" key={b.date}><div className="chart-bars"><span style={{height:(100*b.entries/max)+"%"}} title={b.date+" · "+b.entries+" entries"}/><span style={{height:(100*b.exits/max)+"%"}} title={b.date+" · "+b.exits+" exits"}/></div><small>{days===7||b.date.endsWith("01")||Number(b.date.slice(-2))%5===0?b.date.slice(-2):""}</small></div>)}</div>
        {report.entries===0&&report.exits===0&&<p>No entry or exit events recorded for this period.</p>}
      </section>
      <section className="panel report-table"><div className="eyebrow">DAILY BREAKDOWN</div><h2>Traffic and cash ledger</h2><div className="report-scroll"><table><thead><tr><th>Date (IST)</th><th>Entries</th><th>Exits</th><th>Cash recorded</th></tr></thead><tbody>{[...report.buckets].reverse().map(b=><tr key={b.date}><td>{b.date}</td><td>{b.entries}</td><td>{b.exits}</td><td>{money(b.cash)}</td></tr>)}</tbody></table></div><p>Cash grouped by settlement date, exits by confirmed passage. Mean duration includes only closed stays in the selected period.</p></section>
    </>}
  </div>;
}
