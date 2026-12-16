"use client";
import { useState } from "react";
import tokens from "../../shared/design/tokens.json";
import type { CSSProperties } from "react";

const sections = {
  Overview: ["Workspace overview", "Your central command console", "No workspace configured. Occupancy, entries, revenue and review counts are unavailable."],
  Operations: ["Desktop operations", "Entry, exit and POS", "Manual sessions, cash billing and tickets require the parking engine and authenticated storage."],
  Evidence: ["Evidence & review", "Vehicle records", "No evidence storage configured. No recognition outputs or photos are available."],
  Devices: ["Device administration", "Pairing & configuration", "No paired devices or remote command capability. Device provisioning is disabled."],
  Access: ["Owner access", "Authorization", "GitHub owner authentication is not configured. This public shell grants no operational permissions."],
  "Data Vault": ["Data Vault", "Files & archives", "No backup or private storage configured. Preview, delete and restore are disabled."],
  Settings: ["Settings", "Workspace configuration", "Tariffs, locations and retention policies will require authenticated owner access. Android updates use a signed beta channel; this console cannot authorize device installation."],
} as const;
type Section = keyof typeof sections;
const names = Object.keys(sections) as Section[];

export default function Console() {
  const [section, setSection] = useState<Section>("Overview");
  const [heading, label, detail] = sections[section];
  const style = Object.fromEntries(Object.entries(tokens).map(([k, v]) => ["--" + k, v])) as CSSProperties;
  return <div className="shell" style={style}>
    <aside><div className="brand"><span className="mark">P</span><div>ParkAI<small>OWNER CONSOLE</small></div></div>
      <nav aria-label="Console navigation">{names.map(name => <button key={name} aria-current={section === name ? "page" : undefined} onClick={() => setSection(name)}>{name}</button>)}</nav>
      <div className="sidefoot">v0.1.0-alpha.1<br/>Foundation · cloud disabled</div>
    </aside>
    <main><header><div className="eyebrow">PARKAI / {section.toUpperCase()}</div><span className="status">Not connected</span></header>
      <h1>{heading}</h1><p className="subtitle">Personal parking · Owner workspace</p>
      <div className="notice" role="status">Foundation preview — no live data, authentication or remote actions.</div>
      {section === "Overview" && <div className="metrics">{["Active parking", "Today’s entries", "Revenue", "Needs review"].map(metric => <article key={metric}><p>{metric}</p><strong>—</strong><small>Not configured</small></article>)}</div>}
      <section className="panel"><div className="eyebrow">WORKSPACE</div><h2>{label}</h2><p>{detail}</p>
        {section === "Settings" && <p><a style={{color: "var(--primary)"}} href="https://github.com/shbhmprdhi/ParkAI/releases">Android releases on GitHub</a> · No device installation status available before pairing.</p>}
        {section === "Overview" && <div className="actions"><button onClick={() => setSection("Operations")}>Open operations</button><button onClick={() => setSection("Data Vault")}>Open Data Vault</button></div>}
      </section>
      <footer>Android All-in-one operates independently when the local parking engine is implemented. No cloud connection is required for this preview.</footer>
    </main>
  </div>;
}
