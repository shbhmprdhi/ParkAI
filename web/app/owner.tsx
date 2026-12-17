"use client";
import { useEffect, useState } from "react";
import type { SupabaseClient } from "@supabase/supabase-js";
import { Scan } from "./scan";
import { TicketQr } from "./ticket-qr";
import { parseTicket, ticketPayload } from "../../shared/parking/ticket";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
const configured = Boolean(
  url &&
  /^https:\/\/[a-z0-9-]+\.supabase\.co\/?$/.test(url) &&
  key?.startsWith("sb_publishable_"),
);
let connecting: Promise<SupabaseClient> | undefined;
async function connect() {
  const { createClient } = await import("@supabase/supabase-js");
  return createClient(url!, key!, {
    auth: {
      flowType: "pkce",
      storage: window.sessionStorage,
      detectSessionInUrl: true,
    },
    global: {
      fetch: (input, init) => fetch(input, { ...init, cache: "no-store" }),
    },
  });
}
type Site = {
  id: string;
  name: string;
  workspace_id: string;
  capacity: number | null;
  generation: number;
  tariff: string;
  rate: number;
  grace: number;
  cap: number | null;
};
type Row = {
  id: string;
  verified_plate: string | null;
  opened_at: string;
  status: "active" | "exit_pending" | "closed";
  revision: number;
  fee_paise: number | null;
  closed_at: string | null;
  rate_paise: number;
};
const money = (p: number) => "₹" + (p / 100).toFixed(2);
const stamp = (d: string) =>
  new Date(d).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" });
const fields =
  "id,verified_plate,opened_at,status,revision,fee_paise,closed_at,rate_paise";
const states = {
  active: "Parked",
  exit_pending: "Awaiting passage",
  closed: "Closed",
};
export function Owner() {
  const [client, setClient] = useState<SupabaseClient | null>(null);
  const [user, setUser] = useState("");
  const [message, setMessage] = useState("Checking sign-in…");
  useEffect(() => {
    if (!configured) return;
    let current = true,
      unsubscribe: (() => void) | undefined;
    (connecting ??= connect())
      .then(async (c) => {
        if (!current) return;
        const {
          data: { subscription },
        } = c.auth.onAuthStateChange((event, session) => {
          if (!current) return;
          if (!session) {
            setUser("");
            setMessage(
              event === "SIGNED_OUT"
                ? "Signed out."
                : "Sign in with the approved GitHub account.",
            );
          } else setUser(session.user.id);
        });
        unsubscribe = () => subscription.unsubscribe();
        const { error } = await c.auth.getSession();
        if (current) {
          setClient(c);
          if (error || new URLSearchParams(location.search).has("error"))
            setMessage("Sign-in failed. Try GitHub again.");
          if (location.search || location.hash)
            history.replaceState(null, "", location.pathname);
        }
      })
      .catch(() => {
        if (current)
          setMessage(
            "Cannot start sign-in. Check tab storage and configuration.",
          );
      });
    return () => {
      current = false;
      unsubscribe?.();
    };
  }, []);
  if (!configured)
    return (
      <section className="panel detail">
        <h2>GitHub sign-in is off</h2>
        <p>
          This deployment has no configured owner connection. The demo stays in
          this browser tab.
        </p>
        <a href="https://github.com/shbhmprdhi/ParkAI/tree/build/parking-operations/supabase">
          Owner setup instructions ↗
        </a>
      </section>
    );
  if (!client || !user)
    return (
      <section className="panel">
        <h2>Private parking workspace</h2>
        <p role="status">{message}</p>
        <button
          disabled={!client}
          className="primary"
          onClick={async () => {
            try {
              const { error } = await client!.auth.signInWithOAuth({
                provider: "github",
                options: { redirectTo: location.origin + "/" },
              });
              if (error) throw error;
            } catch {
              setMessage("Could not start GitHub sign-in. Try again.");
            }
          }}
        >
          Continue with GitHub
        </button>
      </section>
    );
  return (
    <section className="pos-demo">
      <div className="panelhead">
        <span>Owner portal · Separate from the demo</span>
        <button
          className="quiet"
          onClick={async () => {
            setUser("");
            setMessage("Signing out…");
            try {
              const { error } = await client.auth.signOut({ scope: "local" });
              if (error) throw error;
              setMessage("Signed out.");
            } catch {
              setMessage(
                "Sign-out unconfirmed. Close this tab before leaving.",
              );
            }
          }}
        >
          Sign out
        </button>
      </div>
      <OwnerPOS key={user} client={client} />
    </section>
  );
}

function OwnerPOS({ client }: { client: SupabaseClient }) {
  const [site, setSite] = useState<Site | null>(null);
  const [rows, setRows] = useState<Row[]>([]);
  const [total, setTotal] = useState(0),
    [page, setPage] = useState(0);
  const [selected, select] = useState<Row | null>(null);
  const [busy, setBusy] = useState(true),
    [stale, setStale] = useState(true);
  const [message, setMessage] = useState("Checking owner access…");
  const [plate, setPlate] = useState(""),
    [search, setSearch] = useState("");
  const [quote, setQuote] = useState<{
    revision: number;
    fee_paise: number;
    id: string;
  } | null>(null);
  const [updated, setUpdated] = useState("");
  const [retry, setRetry] = useState<{
    id: string;
    plate: string;
    site: Site;
  } | null>(null);
  function pick(s: Row | null) {
    select(s);
    setQuote(null);
  }
  function sessions(s: Site) {
    return client
      .from("parkai_sessions")
      .select(fields, { count: "exact" })
      .eq("workspace_id", s.workspace_id)
      .eq("location_id", s.id)
      .eq("is_test", false)
      .eq("data_generation", s.generation);
  }
  async function refresh(index = 0, sid?: string) {
    setBusy(true);
    setStale(true);
    pick(null);
    try {
      const { data: w, error } = await client
        .from("parkai_workspaces")
        .select("id,data_generation")
        .single();
      if (error || !w) throw Error();
      const { data: l } = await client
        .from("parkai_locations")
        .select("id,name,workspace_id,capacity")
        .eq("workspace_id", w.id)
        .single();
      if (!l) throw Error();
      const { data: t } = await client
        .from("parkai_tariffs")
        .select("id,rate_paise,grace_minutes,cap_paise")
        .eq("workspace_id", w.id)
        .eq("location_id", l.id)
        .order("version", { ascending: false })
        .limit(1)
        .single();
      if (!t) throw Error();
      const s = {
        ...l,
        generation: w.data_generation,
        tariff: t.id,
        rate: t.rate_paise,
        grace: t.grace_minutes,
        cap: t.cap_paise,
      };
      const res = await sessions(s)
        .order("opened_at", { ascending: false })
        .order("id")
        .range(index * 20, index * 20 + 19);
      if (res.error) throw res.error;
      if (sid) {
        const one = await sessions(s).eq("id", sid).single();
        if (!one.data || one.error) throw Error();
        pick(one.data);
      }
      setSite(s);
      setRows(res.data);
      setTotal(res.count ?? 0);
      setPage(index);
      setUpdated(stamp(new Date().toISOString()));
      setStale(false);
      setMessage("");
    } catch {
      setSite(null);
      setRows([]);
      setMessage(
        "Could not verify one authorized site. Check the network, binding and tariff, then refresh.",
      );
    } finally {
      setBusy(false);
    }
  }
  useEffect(() => {
    void refresh();
  }, []);
  async function lookup(text: string) {
    if (!site || busy) return;
    setBusy(true);
    pick(null);
    try {
      let query = sessions(site);
      if (text.trim().startsWith("PARKAI:"))
        query = query.eq("id", parseTicket(text, "A"));
      else {
        const p = text.toUpperCase().replace(/[ -]/g, "");
        if (!/^[A-Z0-9]{3,15}$/.test(p)) {
          setMessage("Use an actual ticket QR or verified plate.");
          return;
        }
        query = query.eq("verified_plate", p).neq("status", "closed");
      }
      const { data, error } = await query.maybeSingle();
      if (error) throw error;
      pick(data);
      setMessage(
        data
          ? "Review the ticket before proceeding."
          : "No matching session at this site.",
      );
    } catch {
      setMessage("Lookup failed. Check the ticket, workspace and connection.");
    } finally {
      setBusy(false);
    }
  }
  async function submit(kind: "entry" | "quote" | "settle" | "close") {
    if (!site || busy || stale) return;
    setBusy(true);
    setMessage("");
    const w = site.workspace_id;
    try {
      if (kind === "entry") {
        const req = retry ?? { id: crypto.randomUUID(), plate, site };
        if (req.site.id !== site.id || req.site.generation !== site.generation)
          throw Error();
        setRetry(req);
        const { error } = await client.rpc("parkai_entry", {
          w,
          loc: site.id,
          session_id: req.id,
          plate: req.plate,
          tariff: req.site.tariff,
          test: false,
          generation: site.generation,
        });
        if (error) {
          if (["23505", "P0001", "P0002"].includes(error.code)) setRetry(null);
          throw error;
        }
        setRetry(null);
        setPlate("");
        await refresh(0, req.id);
      } else if (selected) {
        const sid = selected.id;
        if (kind === "quote") {
          setQuote(null);
          const { data, error } = await client.rpc("parkai_quote", { w, sid });
          if (error || data?.id !== sid || data.revision !== selected.revision)
            throw Error();
          setQuote(data);
          return;
        }
        const args = { w, sid, expected_revision: selected.revision };
        if (
          kind === "settle" &&
          (!quote || quote.id !== sid || quote.revision !== selected.revision)
        )
          throw Error();
        const { error } =
          kind === "settle"
            ? await client.rpc("parkai_settle", {
                ...args,
                expected_fee: quote!.fee_paise,
              })
            : await client.rpc("parkai_close", args);
        if (error) throw error;
        await refresh(page, sid);
      }
    } catch {
      pick(null);
      setStale(true);
      setMessage(
        "Action unconfirmed. Refresh and verify records before retrying. Check capacity, duplicate plates and fee changes.",
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <div className="panelhead">
        <span>
          {site?.name}{" "}
          {stale ? "· Unverified" : "· Last refreshed " + updated + " IST"}
        </span>
        <button disabled={busy} className="outline" onClick={() => refresh()}>
          Refresh
        </button>
      </div>
      {message && (
        <p role="status" className="notice">
          {message}
        </p>
      )}
      {site && (
        <div className="bento">
          <section className="panel">
            <h2>Actual vehicle entry</h2>
            <p>
              {money(site.rate)} / started hour · {site.grace} min grace ·{" "}
              {site.cap === null ? "No cap" : money(site.cap) + " cap"}
            </p>
            <label>
              Verified plate (blank for no-read)
              <input
                disabled={busy || !!retry}
                value={plate}
                onChange={(e) => setPlate(e.target.value)}
                maxLength={24}
              />
            </label>
            {retry && (
              <p>
                Unconfirmed ticket {retry.id}. Retry uses the same identifier.
              </p>
            )}
            <button
              className="primary"
              disabled={busy || stale}
              onClick={() => submit("entry")}
            >
              {retry
                ? "Retry same entry"
                : plate.trim()
                  ? "Confirm vehicle entry"
                  : "Confirm no-read entry"}
            </button>
          </section>
          <section className="panel">
            <h2>Ticket & checkout</h2>
            {!busy && (
              <Scan
                onRead={(value) => {
                  try {
                    parseTicket(value, "A");
                    void lookup(value);
                  } catch {
                    pick(null);
                    setMessage("Invalid ticket or wrong workspace.");
                  }
                }}
              />
            )}
            <label>
              Ticket QR or open plate
              <input
                maxLength={100}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </label>
            <button
              disabled={busy || !search.trim()}
              className="outline"
              onClick={() => lookup(search)}
            >
              Find ticket
            </button>
            {selected && (
              <>
                <article className="parking-ticket">
                  <b>ParkAI · {site.name}</b>
                  <h2>{selected.verified_plate ?? "No-read"}</h2>
                  <div>Entry · {stamp(selected.opened_at)} IST</div>
                  <div>{money(selected.rate_paise)} / started hr</div>
                  <div>
                    {states[selected.status]}{" "}
                    {selected.closed_at && stamp(selected.closed_at)}
                  </div>
                  {selected.fee_paise !== null && (
                    <strong>Settlement · {money(selected.fee_paise)}</strong>
                  )}
                  <TicketQr mode="A" id={selected.id} />
                  <div className="ticket-id">
                    {ticketPayload(selected.id, "A")}
                  </div>
                </article>
                <button className="quiet" onClick={() => window.print()}>
                  Print ticket
                </button>
                {selected.status === "active" &&
                  (quote ? (
                    <button
                      className="primary"
                      disabled={busy || stale}
                      onClick={() => submit("settle")}
                    >
                      {quote.fee_paise
                        ? "Confirm cash received · " + money(quote.fee_paise)
                        : "Record free parking"}
                    </button>
                  ) : (
                    <button
                      className="outline"
                      disabled={busy || stale}
                      onClick={() => submit("quote")}
                    >
                      Calculate fee
                    </button>
                  ))}
                {selected.status === "exit_pending" && (
                  <button
                    disabled={busy || stale}
                    className="primary"
                    onClick={() => submit("close")}
                  >
                    Confirm vehicle exit
                  </button>
                )}
              </>
            )}
          </section>
          <section className="panel activity">
            <h2>Site sessions · {total}</h2>
            {rows.map((r) => (
              <button
                disabled={busy || stale}
                key={r.id}
                className="ledger-row"
                style={{ width: "100%", marginTop: 8 }}
                onClick={() => pick(r)}
              >
                <span>
                  {r.verified_plate ?? "No-read"}
                  <small>{r.id.slice(0, 8)}</small>
                </span>
                <span>{stamp(r.opened_at)}</span>
                {states[r.status]}
              </button>
            ))}
            <button
              className="quiet"
              disabled={!page || busy}
              onClick={() => refresh(page - 1)}
            >
              Previous
            </button>
            <button
              className="quiet"
              disabled={(page + 1) * 20 >= total || busy}
              onClick={() => refresh(page + 1)}
            >
              Next
            </button>
          </section>
        </div>
      )}
    </>
  );
}
