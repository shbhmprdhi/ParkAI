import {readFileSync} from "node:fs";
import {test} from "node:test";
import assert from "node:assert/strict";
import {feePaise} from "./rules.ts";
const lines = readFileSync(new URL("./fee-cases.tsv", import.meta.url),"utf8").trim().split("\n").slice(1);
for (const line of lines) {
  const [name,...columns]=line.split("\t");
  const [entry,exit,rate,grace,cap,expected]=columns.map(Number);
  test(name,()=>expected===-1?assert.throws(()=>feePaise(entry,exit,rate,grace,cap)):assert.equal(feePaise(entry,exit,rate,grace,cap),expected));
}
