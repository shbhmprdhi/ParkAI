import {test} from "node:test";
import assert from "node:assert/strict";
import {emptyLedger,enter,quote,settle,close,stats,parseLedger,filterSessions} from "./demo-sessions.ts";
const id="00000000-0000-4000-8000-000000000001", id2="00000000-0000-4000-8000-000000000002";
const t={rate:3000,grace:0,cap:-1}, start=1000;
const opened=()=>enter(emptyLedger(),id,"DEMO-001",start,t);
const q=()=>quote(opened(),id,start+9000000);
test("entry and tariff snapshot",()=>{const x={...t};const l=enter(emptyLedger(),id,"DEMO-001",start,x);x.rate=0;assert.equal(l.sessions[0].tariff.rate,3000);assert.equal(stats(l).open,1)});
test("reject real ID and duplicate open vehicle",()=>{assert.throws(()=>enter(emptyLedger(),id,"MH12AB1234",start,t));assert.throws(()=>enter(opened(),id2,"DEMO-001",start,t))});
test("reject duplicate ID",()=>assert.throws(()=>enter(opened(),id,"DEMO-002",start,t)));
test("invalid tariff",()=>assert.throws(()=>enter(emptyLedger(),id,"DEMO-001",start,{rate:1,grace:0,cap:-1})));
test("quote does not collect cash",()=>{assert.equal(q().fee,9000);assert.equal(stats(opened()).cash,0)});
test("settlement retains occupancy",()=>{const l=settle(opened(),q(),q().at);assert.equal(stats(l).pending,1);assert.equal(stats(l).open,1);assert.equal(stats(l).cash,9000)});
test("tampered and stale quotes rejected",()=>{assert.throws(()=>settle(opened(),{...q(),fee:1},q().at));assert.throws(()=>settle(opened(),q(),q().at+300001));assert.throws(()=>settle(opened(),q(),q().at-1))});
test("exit requires payment and cannot replay",()=>{assert.throws(()=>close(opened(),id,start));const p=settle(opened(),q(),q().at);assert.throws(()=>settle(p,q(),q().at));const c=close(p,id,q().at+1);assert.equal(stats(c).open,0);assert.throws(()=>close(c,id,q().at+2))});
test("free settlement",()=>{const l=enter(emptyLedger(),id,"DEMO-001",start,{rate:0,grace:0,cap:-1});assert.equal(stats(settle(l,quote(l,id,start+1),start+1)).cash,0)});
test("storage round trip incl repeated plate",()=>{const c=close(settle(opened(),q(),q().at),id,q().at);const l=enter(c,id2,"DEMO-001",q().at+1,t);assert.deepEqual(parseLedger(JSON.stringify(l)),l)});
test("corrupt storage rejected",()=>{assert.throws(()=>parseLedger("{}"));assert.throws(()=>parseLedger(JSON.stringify({version:1,sessions:[opened().sessions[0],opened().sessions[0]]})));assert.throws(()=>parseLedger(JSON.stringify({version:1,sessions:[{...opened().sessions[0],vehicle:"REAL"}]})))});
test("filters status, case insensitive search",()=>{assert.equal(filterSessions(opened(),"demo-001","active").length,1);assert.equal(filterSessions(opened(),"demo-001","closed").length,0);assert.equal(filterSessions(opened(),"00000000","all").length,1)});

test("storage reconstruction removes unrecognized properties",()=>{const l=opened();const x={...l.sessions[0],unexpected:"not retained",tariff:{...t,unexpected:"not retained"}};assert.deepEqual(parseLedger(JSON.stringify({version:1,sessions:[x]})),l)});

import {sampleWeek} from "./sample.ts";
for(const now of [Date.parse("2026-12-17T18:30:00Z"),Date.parse("2026-12-17T13:25:00Z")]){
  test("sample week round-trips and respects capacity and time "+now,()=>{
    const ledger=sampleWeek(now);
    assert.deepEqual(parseLedger(JSON.stringify(ledger)),ledger);
    assert.equal(stats(ledger).open,8);
    assert.equal(stats(ledger).pending,1);
    for(const s of ledger.sessions)assert.ok((s.closedAt??s.paidAt??s.entry)<=now);
    assert.equal(stats(enter(ledger,id,"DEMO-001",now,t)).open,9);
  });
}
