import {readFileSync} from "node:fs";
import {test} from "node:test";
import assert from "node:assert/strict";
import {ticketPayload,parseTicket} from "./ticket.ts";
for(const line of readFileSync(new URL("./ticket-cases.tsv",import.meta.url),"utf8").trim().split("\n").slice(1)){
 const [payload,mode,expected]=line.split("\t");
 test(payload+" / "+mode,()=>{if(expected==="INVALID")assert.throws(()=>parseTicket(payload,mode));else{assert.equal(parseTicket(payload,mode),expected);assert.equal(ticketPayload(expected,mode),payload);}});
}
