import {parseLedger} from "./demo-sessions.ts";
import type {Ledger} from "./demo-sessions.ts";
export type DemoManifest={format:"parkai-demo-jsonl";version:1;isTest:true;createdAt:string;records:number;bytes:number;sha256:string};
export const MAX_JSONL_BYTES=600000;
const encoder=new TextEncoder();
export async function digest(text:string){const hash=await crypto.subtle.digest("SHA-256",encoder.encode(text));return Array.from(new Uint8Array(hash),b=>b.toString(16).padStart(2,"0")).join("");}
export async function createBackup(ledger:Ledger,now:number){
  const checked=parseLedger(JSON.stringify(ledger));
  const jsonl=checked.sessions.map(s=>JSON.stringify(s)).join("\n")+(checked.sessions.length?"\n":"");
  const bytes=encoder.encode(jsonl).length;
  if(bytes>MAX_JSONL_BYTES)throw Error("Demo backup exceeds size limit.");
  const manifest:DemoManifest={format:"parkai-demo-jsonl",version:1,isTest:true,createdAt:new Date(now).toISOString(),records:checked.sessions.length,bytes,sha256:await digest(jsonl)};
  return {manifest,jsonl};
}
export async function verifyBackup(manifestText:string,jsonl:string){
  if(manifestText.length>4096||encoder.encode(jsonl).length>MAX_JSONL_BYTES)throw Error("Backup exceeds size limits.");
  const m=JSON.parse(manifestText) as DemoManifest;
  if(!m||m.format!=="parkai-demo-jsonl"||m.version!==1||m.isTest!==true||!Number.isSafeInteger(m.records)||m.records<0||m.records>500||typeof m.createdAt!=="string"||!Number.isFinite(Date.parse(m.createdAt))||!Number.isSafeInteger(m.bytes)||m.bytes!==encoder.encode(jsonl).length||typeof m.sha256!=="string"||!/^[0-9a-f]{64}$/.test(m.sha256))throw Error("Invalid demo manifest.");
  if(await digest(jsonl)!==m.sha256)throw Error("Backup checksum mismatch.");
  const lines=jsonl===""?[]:jsonl.endsWith("\n")?jsonl.slice(0,-1).split("\n"):jsonl.split("\n");
  if(lines.length!==m.records)throw Error("Backup record count mismatch.");
  return parseLedger(JSON.stringify({version:1,sessions:lines.map(l=>JSON.parse(l))}));
}
export function deleteClosed(ledger:Ledger,ids:string[],confirmation:string){
  if(confirmation!=="DELETE DEMO"||ids.length===0||new Set(ids).size!==ids.length)throw Error("Explicit confirmation required.");
  const selected=ledger.sessions.filter(s=>ids.includes(s.id));
  if(selected.length!==ids.length||selected.some(s=>s.status!=="closed"))throw Error("Only selected closed demo sessions can be deleted.");
  return {...ledger,sessions:ledger.sessions.filter(s=>!ids.includes(s.id))};
}
export function restoreEmpty(current:Ledger,backup:Ledger,confirmation:string){
  if(confirmation!=="RESTORE DEMO"||current.sessions.length!==0)throw Error("Restore requires an empty demo ledger and explicit confirmation.");
  return parseLedger(JSON.stringify(backup));
}
