"use client";
import { useState } from "react";
import { DemoPos } from "./demo-pos";
import { DemoReports } from "./demo-reports";
import { DemoVault } from "./demo-vault";
import tokens from "../../shared/design/tokens.json";
import type { CSSProperties } from "react";

const sections = {
  Overview: ["Command center", "Your parking workspace", "Get a complete view of your parking operations."],
  Operations: ["Desktop operations", "Entry, exit and POS", "Try the isolated desktop POS demo. Connected parking records require authenticated storage."],
  Reports: ["Parking reports", "Traffic & settlements", "Explore actual events from your isolated demo session ledger."],
  Evidence: ["Evidence & review", "Vehicle records", "No evidence storage configured. No recognition outputs or photos are available."],
  Devices: ["Device administration", "Pairing & configuration", "No paired devices or remote command capability. Device provisioning is disabled."],
  Access: ["Owner access", "Authorization", "GitHub owner authentication is not configured. This public shell grants no operational permissions."],
  "Data Vault": ["Data Vault", "Files & archives", "Manage isolated demo snapshots, validate backups and preview targeted cleanup. Actual storage remains disconnected."],
  Settings: ["Settings", "Workspace configuration", "Tariffs, locations and retention policies will require authenticated owner access. Android updates use a signed beta channel."],
} as const;
type Section = keyof typeof sections;
const names = Object.keys(sections) as Section[];
const paths: Record<Section | "arrow" | "sun" | "moon" | "car", string> = {
  Overview:"M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z",
  Operations:"M4 7h16m-5-5 5 5-5 5 M20 17H4m5-5-5 5 5 5",
  Reports:"M3 3v18h18 M7 16v-5m5 5V6m5 10V9",
  Evidence:"M3 7h18v14H3z M8 7l2-4h4l2 4 M9 14a3 3 0 1 0 6 0 3 3 0 1 0-6 0",
  Devices:"M3 4h18v12H3z M8 21h8m-4-5v5",
  Access:"M12 2l8 4v6c0 5-4 8-8 10-4-2-8-5-8-10V6z M8 12l3 3 5-6",
  "Data Vault":"M3 7h18v14H3z M5 3h14v4 M9 12h6",
  Settings:"M4 6h16M4 12h16M4 18h16 M8 3v6m8 0v6m-6 0v6",
  arrow:"M5 12h14m-6-6 6 6-6 6",
  sun:"M12 2v2m0 16v2M2 12h2m16 0h2M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2 M8 12a4 4 0 1 0 8 0 4 4 0 1 0-8 0",
  moon:"M20 15A9 9 0 0 1 9 4a9 9 0 1 0 11 11",
  car:"M5 17v3m14-3v3M3 17h18v-6l-3-6H6l-3 6zM3 11h18M7 14h2m6 0h2",
};
function Icon({name}:{name:keyof typeof paths}) {
  return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={paths[name]}/></svg>;
}
function SiteDiagram() {
  return <div className="diagram" role="img" aria-label="Illustrative parking lane diagram, not a real site or occupancy map">
    <svg viewBox="0 0 440 210" width="100%" aria-hidden="true">
      <g fill="none" stroke="currentColor" strokeWidth="1.2">
        <path d="M36 20H404V190H36Z" strokeDasharray="4 6" opacity=".45"/>
        {Array.from({length:6},(_,i)=><g key={i}><rect x={54+i*56} y="31" width="43" height="48" rx="5" opacity=".48"/><rect x={54+i*56} y="131" width="43" height="48" rx="5" opacity=".48"/></g>)}
        <path d="M13 105H427" strokeDasharray="7 8" opacity=".6"/>
        <path d="M115 97l9 8-9 8m203-16 9 8-9 8"/>
        <rect x="191" y="87" width="57" height="36" rx="11" fill="var(--surface)" stroke="var(--primary)" strokeWidth="2"/>
        <path d="M201 93h37v24h-37zm8 0v24m21-24v24" stroke="var(--primary)"/>
      </g>
      <text x="220" y="15" textAnchor="middle" fill="currentColor" fontSize="10" letterSpacing="2">ILLUSTRATIVE SITE</text>
    </svg>
  </div>;
}
export default function Console() {
  const [section, setSection] = useState<Section>("Overview");
  const [light, setLight] = useState(false);
  const [heading, label, detail] = sections[section];
  const palette = light ? {...tokens,canvas:tokens.lightCanvas,surface:tokens.lightSurface,text:tokens.lightText,muted:tokens.lightMuted,primary:tokens.lightPrimary,outline:tokens.lightOutline,elevated:"#D3E0EA"} : tokens;
  const style = Object.fromEntries(Object.entries(palette).map(([k,v])=>["--"+k,v])) as CSSProperties;
  return <div className="shell" style={style} data-theme={light?"light":"dark"}>
    <aside><div className="brand"><span className="mark"><Icon name="car"/></span><div>ParkAI<small>OWNER CONSOLE</small></div></div>
      <div className="navlabel">WORKSPACE</div>
      <nav aria-label="Console navigation">{names.map(name=><button key={name} aria-current={section===name?"page":undefined} onClick={()=>setSection(name)}><Icon name={name}/>{name}</button>)}</nav>
      <div className="sidefoot"><div className="workspace-avatar">P</div><div>Personal workspace<small>Foundation preview</small></div></div>
    </aside>
    <main><header><div className="eyebrow">WORKSPACE / {section.toUpperCase()}</div><div className="top-actions"><span className="status"><i/>Not connected</span><button className="icon-button" onClick={()=>setLight(!light)} aria-label={light?"Switch to dark theme":"Switch to light theme"}><Icon name={light?"moon":"sun"}/></button></div></header>
      <div className="heading"><div><p className="eyebrow">PARKING INTELLIGENCE</p><h1>{heading}</h1><p className="subtitle">{detail}</p></div>{section==="Overview"&&<button className="primary" onClick={()=>setSection("Operations")}>Open operations <Icon name="arrow"/></button>}</div>
      <div className="notice" role="status"><span className="dot"/>Foundation preview · Live data, authentication and remote actions are not configured.</div>
      {section==="Overview"?<>
        <div className="metrics">{([{title:"Active parking",icon:"Overview"},{title:"Today's entries",icon:"Operations"},{title:"Revenue · INR",icon:"Data Vault"},{title:"Needs review",icon:"Evidence"}] as {title:string,icon:Section}[]).map(metric=><article key={metric.title}><div className="metric-top"><span>{metric.title}</span><Icon name={metric.icon}/></div><strong>—</strong><small>Not available</small></article>)}</div>
        <div className="bento"><section className="panel site"><div className="panelhead"><div><div className="eyebrow">OPERATIONS</div><h2>Site overview</h2></div><span className="tag">Not configured</span></div><SiteDiagram/><div className="panelbottom"><span>Conceptual layout only · No live occupancy</span><button className="quiet" onClick={()=>setSection("Devices")}>Devices <Icon name="arrow"/></button></div></section>
        <section className="panel"><div className="eyebrow">SYSTEM STATUS</div><h2>Connection center</h2><div className="system-rows">{(["Devices","Access","Evidence","Data Vault"] as Section[]).map(s=><button key={s} onClick={()=>setSection(s)}><Icon name={s}/><span>{s}<small>Not configured</small></span><Icon name="arrow"/></button>)}</div></section>
        <section className="panel activity"><div className="panelhead"><div><div className="eyebrow">RECORDS</div><h2>Recent activity</h2></div><button className="quiet" onClick={()=>setSection("Operations")}>View operations <Icon name="arrow"/></button></div><div className="empty"><Icon name="Operations"/><p>No operational database connected.</p><small>Entry and exit records will appear here when enabled.</small></div></section></div>
      </>:section==="Operations"?<DemoPos/>:section==="Reports"?<DemoReports openOperations={()=>setSection("Operations")}/>:section==="Data Vault"?<DemoVault/>:<section className="panel detail"><div className="eyebrow">WORKSPACE</div><h2>{label}</h2><p>{detail}</p>{section==="Settings"&&<p><a href="https://github.com/shbhmprdhi/ParkAI/releases">Android releases on GitHub</a> · Device installation status unavailable before pairing.</p>}<button className="quiet" onClick={()=>setSection("Overview")}>Back to overview <Icon name="arrow"/></button></section>}
      <footer>ParkAI · Standalone Android + Web owner console · Foundation</footer>
    </main>
  </div>;
}
