"use client";
import { useEffect, useState } from "react";
import { Scan } from "./scan";
import { TicketQr } from "./ticket-qr";
import { ticketPayload, parseTicket } from "../../shared/parking/ticket";
import {
  capacity,
  vehicles,
  emptyLedger,
  enter,
  quote,
  settle,
  close,
  stats,
  filterSessions,
  parseLedger,
} from "../lib/demo-sessions";
import type { Ledger, Quote, Session } from "../lib/demo-sessions";

import { DEMO_STORAGE_KEY as STORAGE } from "../lib/demo-reports";
const money = (p: number) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" }).format(
    p / 100,
  );
const timestamp = (n: number) =>
  new Date(n).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" });
const labels = {
  active: "Active",
  exit_pending: "Awaiting exit",
  closed: "Closed",
};
function Ticket({ session }: { session: Session }) {
  return (
    <article className="parking-ticket">
      <div className="ticket-head">
        <strong>ParkAI</strong>
        <span>DEMO · NOT VALID</span>
      </div>
      <h2>{session.vehicle}</h2>
      <div className="ticket-body">
        <span>Entry (IST)</span>
        <b>{timestamp(session.entry)}</b>
        <span>Tariff</span>
        <b>{money(session.tariff.rate)} / started hr</b>
        <span>Grace</span>
        <b>{session.tariff.grace} min</b>
        <span>Cap</span>
        <b>{session.tariff.cap === -1 ? "None" : money(session.tariff.cap)}</b>
        <span>Status</span>
        <b>{labels[session.status]}</b>
        {session.closedAt !== undefined && (
          <>
            <span>Exit (IST)</span>
            <b>{timestamp(session.closedAt)}</b>
          </>
        )}
      </div>
      <div className="ticket-total">
        <span>Recorded settlement</span>
        <strong>{session.fee === undefined ? "—" : money(session.fee)}</strong>
      </div>
      <TicketQr id={session.id} />
      <p className="ticket-id">{ticketPayload(session.id, "D")}</p>
      <small>Sample parking lookup QR · Not payment</small>
    </article>
  );
}
export function DemoPos({
  initial = "",
  preferred,
}: {
  initial?: string;
  preferred?: string;
}) {
  const [ledger, setLedger] = useState<Ledger>(emptyLedger);
  const [ready, setReady] = useState(false);
  const [blocked, setBlocked] = useState(false);
  const [notice, setNotice] = useState("");
  const [vehicle, setVehicle] = useState(preferred ?? vehicles[0]);
  const [rate, setRate] = useState(3000);
  const [grace, setGrace] = useState(0);
  const [cap, setCap] = useState(-1);
  const [selected, setSelected] = useState(initial);
  const [ticketInput, setTicketInput] = useState("");
  const [quoted, setQuoted] = useState<Quote | null>(null);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("all");
  const [page, setPage] = useState(0);
  const [reset, setReset] = useState(false);
  useEffect(() => {
    try {
      const saved = parseLedger(sessionStorage.getItem(STORAGE));
      setLedger(saved);
      if (!preferred)
        setVehicle(
          vehicles.find(
            (v) =>
              !saved.sessions.some(
                (s) => s.vehicle === v && s.status !== "closed",
              ),
          ) ?? vehicles[0],
        );
      if (initial) document.getElementById("checkout")?.scrollIntoView();
    } catch {
      setBlocked(true);
      setNotice(
        "Demo storage cannot be read. Reset it explicitly to continue; no real records are affected.",
      );
    } finally {
      setReady(true);
    }
  }, []);
  const summary = stats(ledger),
    current = ledger.sessions.find((s) => s.id === selected);
  const filtered = filterSessions(ledger, query, status),
    pages = Math.max(1, Math.ceil(filtered.length / 10)),
    visiblePage = Math.min(page, pages - 1);
  function commit(next: Ledger, message: string) {
    // Save before acknowledging the mutation. Storage is tab-local; never send it to a server.
    try {
      sessionStorage.setItem(STORAGE, JSON.stringify(next));
    } catch {
      throw Error("Browser storage unavailable; change not saved.");
    }
    setLedger(next);
    setNotice(message);
  }
  function action(fn: () => void) {
    if (!ready || blocked) return;
    try {
      fn();
    } catch (e) {
      setNotice(e instanceof Error ? e.message : "Action failed.");
    }
  }
  function select(id: string) {
    setSelected(id);
    setQuoted(null);
  }
  function lookup(value: string) {
    select("");
    setTicketInput("");
    action(() => {
      const id = parseTicket(value, "D");
      if (!ledger.sessions.some((s) => s.id === id))
        throw Error("Ticket not found in this demo tab.");
      select(id);
      setNotice("Ticket found. Review before checkout.");
    });
  }
  function resetDemo() {
    try {
      sessionStorage.setItem(STORAGE, JSON.stringify(emptyLedger()));
      setLedger(emptyLedger());
      setVehicle(vehicles[0]);
      setBlocked(false);
      select("");
      setReset(false);
      setPage(0);
      setNotice("Synthetic demo records cleared.");
    } catch {
      setNotice("Browser storage unavailable; reset not confirmed.");
    }
  }
  return (
    <div className="pos-demo">
      <div className="metrics">
        {[
          {
            label: "Occupied / demo capacity",
            value: summary.open + " / " + capacity,
          },
          { label: "Available demo spaces", value: summary.available },
          { label: "Awaiting passage", value: summary.pending },
          { label: "Recorded demo cash", value: money(summary.cash) },
        ].map((m) => (
          <article key={m.label}>
            <span>{m.label}</span>
            <strong>{m.value}</strong>
            <small>Demo workspace</small>
          </article>
        ))}
      </div>
      {notice && (
        <p className="notice" role="status">
          {notice}
        </p>
      )}
      <div className="bento">
        <section className="panel">
          <div className="eyebrow">DEMO ENTRY</div>
          <h2>New parking ticket</h2>
          <label>
            Sample vehicle
            <select
              value={vehicle}
              onChange={(e) => setVehicle(e.target.value)}
            >
              {vehicles.map((v) => (
                <option key={v}>{v}</option>
              ))}
            </select>
          </label>
          <label>
            Tariff
            <select
              value={rate}
              onChange={(e) => setRate(Number(e.target.value))}
            >
              <option value={0}>Free parking</option>
              <option value={3000}>₹30 per started hour</option>
              <option value={5000}>₹50 per started hour</option>
            </select>
          </label>
          <div className="tariff-grid">
            <label>
              Grace
              <select
                value={grace}
                onChange={(e) => setGrace(Number(e.target.value))}
              >
                {[0, 10, 15].map((n) => (
                  <option key={n} value={n}>
                    {n} min
                  </option>
                ))}
              </select>
            </label>
            <label>
              Fee cap
              <select
                value={cap}
                onChange={(e) => setCap(Number(e.target.value))}
              >
                <option value={-1}>None</option>
                <option value={10000}>₹100</option>
                <option value={20000}>₹200</option>
              </select>
            </label>
          </div>
          <p>
            Tariff is saved with the ticket. After grace, the full elapsed time
            is charged.
          </p>
          <button
            className="primary"
            disabled={!ready || blocked}
            onClick={() =>
              action(() => {
                const id = crypto.randomUUID();
                commit(
                  enter(ledger, id, vehicle, Date.now(), { rate, grace, cap }),
                  "Demo entry confirmed.",
                );
                select(id);
                document.getElementById("checkout")?.scrollIntoView();
              })
            }
          >
            Confirm demo entry
          </button>
        </section>
        <section className="panel" id="checkout">
          <div className="eyebrow">DEMO CHECKOUT</div>
          <h2>Settlement & passage</h2>
          <Scan onRead={lookup} />
          <label>
            Ticket QR payload
            <input
              value={ticketInput}
              onChange={(e) => setTicketInput(e.target.value)}
              maxLength={100}
              placeholder="PARKAI:1:D:…"
            />
          </label>
          <button
            className="quiet"
            disabled={!ready || blocked || !ticketInput.trim()}
            onClick={() => lookup(ticketInput)}
          >
            Find by QR payload
          </button>
          <label>
            Session
            <select value={selected} onChange={(e) => select(e.target.value)}>
              <option value="">Select ticket</option>
              {ledger.sessions.map((s) => (
                <option value={s.id} key={s.id}>
                  {s.vehicle} · {s.id.slice(0, 8)} · {labels[s.status]}
                </option>
              ))}
            </select>
          </label>
          {current && (
            <>
              <Ticket session={current} />
              <div className="actions">
                <button className="quiet" onClick={() => window.print()}>
                  Print demo ticket
                </button>
                {current.status === "active" && (
                  <>
                    <button
                      className="quiet"
                      disabled={blocked}
                      onClick={() =>
                        action(() => {
                          setQuoted(quote(ledger, current.id, Date.now()));
                          setNotice(
                            "Quote ready for 5 minutes. No payment recorded.",
                          );
                        })
                      }
                    >
                      Calculate fee
                    </button>
                    {quoted?.id === current.id && (
                      <>
                        <h2>{money(quoted.fee)}</h2>
                        <button
                          className="primary"
                          disabled={blocked}
                          onClick={() =>
                            action(() => {
                              commit(
                                settle(ledger, quoted, Date.now()),
                                "Demo settlement recorded. Confirm passage separately.",
                              );
                              setQuoted(null);
                            })
                          }
                        >
                          {quoted.fee === 0
                            ? "Record free settlement"
                            : "Record demo cash"}
                        </button>
                      </>
                    )}
                  </>
                )}
                {current.status === "exit_pending" && (
                  <button
                    className="primary"
                    disabled={blocked}
                    onClick={() =>
                      action(() =>
                        commit(
                          close(ledger, current.id, Date.now()),
                          "Demo exit confirmed. Session closed.",
                        ),
                      )
                    }
                  >
                    Confirm demo exit
                  </button>
                )}
              </div>
            </>
          )}
        </section>
        <section className="panel activity">
          <div className="panelhead">
            <div>
              <div className="eyebrow">DEMO HISTORY</div>
              <h2>Session ledger</h2>
            </div>
            <button className="quiet" onClick={() => setReset(!reset)}>
              Reset demo records
            </button>
          </div>
          {reset && (
            <div className="notice reset">
              <p>
                Clear {ledger.sessions.length} synthetic sessions in this tab
                only? This cannot affect actual parking records.
              </p>
              <button className="primary" onClick={resetDemo}>
                Confirm demo reset
              </button>
              <button className="quiet" onClick={() => setReset(false)}>
                Cancel
              </button>
            </div>
          )}
          <div className="ledger-filters">
            <label>
              Find ticket or demo vehicle
              <input
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setPage(0);
                }}
                placeholder="DEMO-001 or ticket ID"
                maxLength={64}
              />
            </label>
            <label>
              Status
              <select
                value={status}
                onChange={(e) => {
                  setStatus(e.target.value);
                  setPage(0);
                }}
              >
                <option value="all">All states</option>
                {Object.entries(labels).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v}
                  </option>
                ))}
              </select>
            </label>
          </div>
          {filtered.length === 0 ? (
            <p>No matching demo sessions.</p>
          ) : (
            <div className="ledger">
              {filtered
                .slice(visiblePage * 10, visiblePage * 10 + 10)
                .map((s) => (
                  <button
                    key={s.id}
                    className="ledger-row"
                    aria-pressed={s.id === selected}
                    onClick={() => {
                      select(s.id);
                      document.getElementById("checkout")?.scrollIntoView();
                    }}
                  >
                    <span>
                      {s.vehicle}
                      <small>
                        {s.id.slice(0, 8)} · {timestamp(s.entry)}
                      </small>
                    </span>
                    <span>{labels[s.status]}</span>
                    <span>{s.fee === undefined ? "—" : money(s.fee)}</span>
                  </button>
                ))}
            </div>
          )}
          <div className="panelbottom">
            <span>
              {filtered.length} matching · Page {visiblePage + 1} of {pages}
            </span>
            <div className="actions">
              <button
                className="quiet"
                disabled={visiblePage === 0}
                onClick={() => setPage(visiblePage - 1)}
              >
                Previous
              </button>
              <button
                className="quiet"
                disabled={visiblePage + 1 >= pages}
                onClick={() => setPage(visiblePage + 1)}
              >
                Next
              </button>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
