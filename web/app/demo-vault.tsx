"use client";
import {useEffect,useState} from "react";
import {emptyLedger,parseLedger,stats} from "../lib/demo-sessions";
import type {Ledger} from "../lib/demo-sessions";
import {DEMO_STORAGE_KEY} from "../lib/demo-reports";
import {createBackup,verifyBackup,deleteClosed,restoreEmpty,MAX_JSONL_BYTES} from "../lib/demo-vault";
import type {DemoManifest} from "../lib/demo-vault";

function download(name:string,text:string,mime:string){
  const url=URL.createObjectURL(new Blob([text],{type:mime}));
  const a=document.createElement("a");a.href=url;a.download=name;a.click();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
}
export function DemoVault(){
  const [ledger,setLedger]=useState<Ledger|null>(null);
  const [snapshot,setSnapshot]=useState<string|null>(null);
  const [message,setMessage]=useState("");
  const [busy,setBusy]=useState(false);
  const [backup,setBackup]=useState<{manifest:DemoManifest;jsonl:string}|null>(null);
  const [manifestFile,setManifestFile]=useState<File|null>(null);
  const [dataFile,setDataFile]=useState<File|null>(null);
  const [verified,setVerified]=useState<Ledger|null>(null);
  const [selected,setSelected]=useState<string[]>([]);
  const [filter,setFilter]=useState("");
  const [confirm,setConfirm]=useState("");
  const [restoreConfirm,setRestoreConfirm]=useState("");
  function refresh(){
    try{const raw=sessionStorage.getItem(DEMO_STORAGE_KEY);setLedger(parseLedger(raw));setSnapshot(raw);setSelected([]);setConfirm("");setVerified(null);setRestoreConfirm("");setBackup(null);setMessage("");}
    catch{setLedger(null);setMessage("Demo storage unavailable or invalid. No records changed.");}
  }
  useEffect(()=>{refresh()},[]);
  async function action(fn:()=>Promise<void>|void){if(busy)return;setBusy(true);try{await fn()}catch(e){setMessage(e instanceof Error?e.message:"Action failed.");}finally{setBusy(false);}}
  function commit(next:Ledger){
    if(sessionStorage.getItem(DEMO_STORAGE_KEY)!==snapshot)throw Error("Ledger changed. Refresh and review again.");
    const raw=JSON.stringify(next);sessionStorage.setItem(DEMO_STORAGE_KEY,raw);setLedger(next);setSnapshot(raw);setSelected([]);setConfirm("");setVerified(null);setRestoreConfirm("");setBackup(null);
  }
  const closed=ledger?.sessions.filter(s=>s.status==="closed")??[];
  const visible=closed.filter(s=>(s.vehicle+" "+s.id).toUpperCase().includes(filter.trim().toUpperCase()));
  const summary=ledger?stats(ledger):null;
  return <div className="pos-demo vault-demo">
    <div className="notice">DEMO ONLY · Browser-tab synthetic records. No actual vehicle data, device storage access, cloud archives or credential access. Automatic cleanup is off.</div>
    <div className="panelhead"><h2>Storage overview</h2><button className="quiet" disabled={busy} onClick={refresh}>Refresh</button></div>
    <div className="metrics">{[{label:"Demo sessions",value:ledger?.sessions.length??"—",note:"This tab only"},{label:"Demo JSON bytes",value:ledger?new TextEncoder().encode(JSON.stringify(ledger)).length:"—",note:"Serialized size, not disk usage"},{label:"Cloud & evidence",value:"—",note:"Not connected"},{label:"GitHub archives",value:"—",note:"Not configured"}].map(m=><article key={m.label}><span>{m.label}</span><strong>{m.value}</strong><small>{m.note}</small></article>)}</div>
    {message&&<div className="notice" role="status">{message}</div>}
    <div className="bento">
      <section className="panel"><div className="eyebrow">LOCAL DEMO BACKUP</div><h2>Export snapshot</h2><p>Generate a JSON manifest and JSONL records file with SHA-256 integrity checksum. Save both files. Synthetic plaintext only; not a production encrypted archive.</p>
      <button className="primary" disabled={!ledger||busy} onClick={()=>action(async()=>{if(!ledger)return;setBackup(await createBackup(ledger,Date.now()));setMessage("Demo backup prepared. Download both files.")})}>Prepare demo backup</button>
      {backup&&<><p>{backup.manifest.records} records · {backup.manifest.bytes} bytes</p><p className="ticket-id">SHA-256 {backup.manifest.sha256}</p><div className="actions"><button className="quiet" onClick={()=>download("parkai-demo-manifest.json",JSON.stringify(backup.manifest,null,2),"application/json")}>Manifest JSON</button><button className="quiet" onClick={()=>download("parkai-demo-sessions.jsonl",backup.jsonl,"application/x-ndjson")}>Sessions JSONL</button></div></>}
      </section>
      <section className="panel"><div className="eyebrow">VALIDATE & RESTORE</div><h2>Import demo backup</h2><p>Choose both files. Restore is allowed only into an empty demo ledger. Checksums detect corruption, not authenticity.</p>
        <label>Manifest JSON<input type="file" accept=".json,application/json" disabled={busy} onChange={e=>{setManifestFile(e.target.files?.[0]??null);setVerified(null);setRestoreConfirm("")}}/></label>
        <label>Sessions JSONL<input type="file" accept=".jsonl,application/x-ndjson" disabled={busy} onChange={e=>{setDataFile(e.target.files?.[0]??null);setVerified(null);setRestoreConfirm("")}}/></label>
        <button className="quiet" disabled={!manifestFile||!dataFile||busy} onClick={()=>action(async()=>{setVerified(null);if(!manifestFile||!dataFile)return;if(manifestFile.size>4096||dataFile.size>MAX_JSONL_BYTES)throw Error("Backup files exceed size limit.");const l=await verifyBackup(await manifestFile.text(),await dataFile.text());setVerified(l);setMessage("Demo backup checksum and session validation passed.")})}>Validate backup</button>
        {verified&&<><p>{verified.sessions.length} valid synthetic sessions · {stats(verified).open} open</p><label>Type RESTORE DEMO<input value={restoreConfirm} onChange={e=>setRestoreConfirm(e.target.value)}/></label><button className="primary" disabled={busy||!ledger||ledger.sessions.length!==0||restoreConfirm!=="RESTORE DEMO"} onClick={()=>action(()=>{if(!ledger)return;commit(restoreEmpty(ledger,verified,restoreConfirm));setMessage("Demo snapshot restored to this tab.")})}>Restore into empty demo</button></>}
      </section>
      <section className="panel activity"><div className="eyebrow">TARGETED CLEANUP</div><h2>Closed demo records</h2><p>{summary?.open??"—"} open sessions protected. Select only closed sessions; deletion removes their synthetic financial history from reports. No actual records affected.</p>
        <label>Find closed ticket<input value={filter} onChange={e=>setFilter(e.target.value)} maxLength={64}/></label>
        <div className="vault-list">{visible.map(s=><label className="vault-record" key={s.id}><input type="checkbox" checked={selected.includes(s.id)} disabled={busy} onChange={e=>{setSelected(old=>e.target.checked?[...old,s.id]:old.filter(id=>id!==s.id));setConfirm("")}}/><span>{s.vehicle} · {s.id.slice(0,8)}</span><span>₹{((s.fee??0)/100).toFixed(2)}</span></label>)}</div>
        {!visible.length&&<p>No matching closed demo records.</p>}
        <p>{selected.length} selected (including any hidden by search).</p>
        {selected.length>0&&<><label>Type DELETE DEMO<input value={confirm} onChange={e=>setConfirm(e.target.value)}/></label><button className="primary" disabled={busy||confirm!=="DELETE DEMO"} onClick={()=>action(()=>{if(!ledger)return;commit(deleteClosed(ledger,selected,confirm));setMessage("Selected closed demo records removed from this tab.")})}>Delete selected demo records</button></>}
      </section>
    </div>
  </div>;
}
