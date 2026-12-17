import { useEffect, useState } from "react";
import {
  capacity,
  vehicles,
  stats,
  parseLedger,
  type Ledger,
} from "../lib/demo-sessions";
import { demoReport, DEMO_STORAGE_KEY } from "../lib/demo-reports";
import { sampleWeek } from "../lib/sample";
import { Icon } from "./icons";

const money = (p: number) => "₹" + (p / 100).toLocaleString("en-IN");
const time = (ms: number) =>
  new Date(ms).toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Asia/Kolkata",
  });
const states = {
  active: "Parked",
  exit_pending: "Awaiting exit",
  closed: "Exited",
};
function Car({ bay }: { bay: number }) {
  const paint = [
    "#8ab0ff",
    "#edeff6",
    "#558df9",
    "#afc1da",
    "#70819b",
    "#5da2ff",
  ][bay % 6];
  return (
    <svg viewBox="0 0 44 86" className="vehicle" aria-hidden="true">
      <defs>
        <linearGradient id={"paint" + bay}>
          <stop stopColor="#000" stopOpacity=".45" />
          <stop offset=".15" stopColor="white" stopOpacity=".19" />
          <stop offset=".4" stopColor="white" stopOpacity=".06" />
          <stop offset=".85" stopColor="#07101a" stopOpacity=".08" />
          <stop offset="1" stopColor="#101728" stopOpacity=".52" />
        </linearGradient>
      </defs>
      <rect x="3" y="10" width="38" height="63" rx="7" fill="#070f1c" />
      <path
        fill={paint}
        stroke="#090f18"
        d="M5 13Q5 2 15 2H29Q39 2 39 13V74Q39 83 32 84H12Q5 83 5 74Z"
      />
      <path d="M6 15Q22 10 38 15L35 4Q22 1 9 4Z" fill="#fff" opacity=".14" />
      <path
        fill="#0f2038"
        d="M7 23Q22 17 37 23L33 36Q22 33 11 36ZM7 27L10 37V58L7 67ZM37 27L34 37V58L37 67ZM11 60Q22 63 33 60L36 70Q22 75 8 70Z"
      />
      <path
        fill="#a7c8fa"
        opacity=".25"
        d="M8 24Q22 19 36 24L35 27Q18 24 10 33ZM11 63L30 63L10 68Z"
      />
      <path
        stroke={paint}
        strokeWidth="2"
        d="M6 45H11M33 45H38M3 32L7 30M37 30L41 32"
      />
      <rect
        x="5"
        y="2"
        width="34"
        height="82"
        rx="10"
        fill={"url(#paint" + bay + ")"}
      />
      <path stroke="white" strokeWidth="2.5" d="M8 9L14 6M30 6L36 9" />
      <path stroke="#fa6067" strokeWidth="2.5" d="M7 77L14 80M30 80L37 77" />
    </svg>
  );
}
function Trend({ ledger, now }: { ledger: Ledger; now: number }) {
  const { buckets, cash } = demoReport(ledger, now, 7);
  const [focus, setFocus] = useState<number | null>(null);
  const max = Math.max(100, ...buckets.map((b) => b.cash));
  const y = (i: number) => 118 - (102 * buckets[i].cash) / max;
  const x = (i: number) => 8 + 50 * i;
  const path = buckets
    .map((_, i) =>
      i
        ? "C" +
          (x(i) - 25) +
          " " +
          y(i - 1) +
          " " +
          (x(i) - 25) +
          " " +
          y(i) +
          " " +
          x(i) +
          " " +
          y(i)
        : "M8 " + y(i),
    )
    .join(" ");
  return (
    <div className="trend">
      <div className="total">
        {money(focus === null ? cash : buckets[focus].cash)}
      </div>
      <small>
        {focus === null
          ? "Total cash · Last 7 days"
          : buckets[focus].date + " · " + buckets[focus].entries + " entries"}
      </small>
      <svg
        viewBox="0 0 316 128"
        width="100%"
        role="img"
        aria-label="Seven days of recorded cash"
      >
        <defs>
          <linearGradient id="fill" x1="0" y1="0" x2="0" y2="1">
            <stop stopColor="#4d8aff" stopOpacity=".42" />
            <stop offset="1" stopColor="#4d8aff" stopOpacity="0" />
          </linearGradient>
        </defs>
        {[16, 50, 84, 118].map((y) => (
          <path
            key={y}
            d={"M8 " + y + "h300"}
            stroke="var(--outline)"
            strokeDasharray="3 4"
          />
        ))}
        <path d={path + " L308 122 H8Z"} fill="url(#fill)" />
        <path
          d={path}
          fill="none"
          stroke="#5994ff"
          strokeWidth="3"
          strokeLinecap="round"
        />
        {buckets.map((b, i) => (
          <circle
            key={i}
            cx={x(i)}
            cy={y(i)}
            r={i === (focus ?? 6) ? 5 : 3}
            stroke="var(--surface)"
            strokeWidth="2"
            fill="#79adff"
          />
        ))}
      </svg>
      <div className="week">
        {buckets.map((b, i) => (
          <button
            key={i}
            aria-pressed={focus === i}
            onClick={() => setFocus(i === focus ? null : i)}
            aria-label={b.date + " " + money(b.cash)}
          >
            {new Date(b.date).toLocaleDateString("en-IN", {
              weekday: "short",
              timeZone: "UTC",
            })}
          </button>
        ))}
      </div>
    </div>
  );
}
export function Overview({
  open,
  reports,
}: {
  open: (id?: string, vehicle?: string) => void;
  reports: () => void;
}) {
  const [data, setData] = useState<{ ledger: Ledger; now: number } | null>(
    null,
  );
  const [error, setError] = useState(false);
  useEffect(() => {
    function refresh() {
      try {
        const raw = sessionStorage.getItem(DEMO_STORAGE_KEY),
          now = Date.now();
        const ledger = raw === null ? sampleWeek(now) : parseLedger(raw);
        if (raw === null)
          sessionStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(ledger));
        setData({ ledger, now });
        setError(false);
      } catch {
        setError(true);
      }
    }
    refresh();
    const timer = setInterval(refresh, 60000);
    return () => clearInterval(timer);
  }, []);
  if (error)
    return (
      <p role="alert">
        Demo storage is unavailable. Open Operations to inspect or reset it.
      </p>
    );
  if (!data) return <p role="status">Opening demo workspace…</p>;
  const { ledger, now } = data;
  const summary = stats(ledger),
    today = demoReport(ledger, now, 7).buckets[6];
  const metrics = [
    ["Occupancy", summary.open, "car", " / " + capacity],
    ["Available spaces", summary.available, "parking", ""],
    ["Entries today", today.entries, "entry", ""],
    ["Cash today", money(today.cash), "cash", ""],
  ] as const;
  const recent = [...ledger.sessions]
    .sort(
      (a, b) =>
        (b.closedAt ?? b.paidAt ?? b.entry) -
        (a.closedAt ?? a.paidAt ?? a.entry),
    )
    .slice(0, 6);
  return (
    <>
      <div className="metrics kpis">
        {metrics.map(([name, value, icon, note]) => (
          <article key={name}>
            <div className="metric-top">
              <span>{name}</span>
              <i>
                <Icon name={icon} />
              </i>
            </div>
            <strong>
              {value}
              <em>{note}</em>
            </strong>
          </article>
        ))}
      </div>
      <div className="bento dashboard">
        <section className="panel lot">
          <div className="panelhead">
            <h2>Parking layout</h2>
            <div className="legend">
              <span>Occupied</span>
              <span>Available</span>
            </div>
          </div>
          <div className="bays">
            {vehicles.map((v, i) => {
              const s = ledger.sessions.find(
                (s) => s.vehicle === v && s.status !== "closed",
              );
              const label =
                (i < 6 ? "A" : "B") + String((i % 6) + 1).padStart(2, "0");
              return (
                <button
                  className={"bay " + (s ? "occupied" : "free")}
                  key={v}
                  aria-label={
                    label +
                    " " +
                    (s ? s.vehicle + " " + states[s.status] : "available")
                  }
                  onClick={() => open(s?.id, v)}
                >
                  {s ? <Car bay={i} /> : <span className="plus">+</span>}
                  <span>{label}</span>
                </button>
              );
            })}
            <div className="drive">
              <Icon name="arrow" />
              <i />
              <Icon name="arrow" />
              <i />
              <Icon name="arrow" />
            </div>
          </div>
          <div className="panelbottom">
            <span>Demo bays · Select a space to open POS</span>
            <button
              onClick={() =>
                open(
                  ledger.sessions.find((s) => s.status === "exit_pending")?.id,
                )
              }
              className="quiet"
            >
              {summary.pending} awaiting exit <Icon name="arrow" />
            </button>
          </div>
        </section>
        <section className="panel revenue">
          <div className="panelhead">
            <h2>Cash overview</h2>
            <button
              className="quiet"
              onClick={reports}
              aria-label="Open cash reports"
            >
              <Icon name="arrow" />
            </button>
          </div>
          <Trend ledger={ledger} now={now} />
        </section>
        <section className="panel activity">
          <div className="panelhead">
            <h2>Recent sessions</h2>
            <button className="quiet" onClick={() => open()}>
              View all <Icon name="arrow" />
            </button>
          </div>
          {recent.length ? (
            <>
              <div className="session headings">
                <span>Vehicle</span>
                <span>Entry · IST</span>
                <span>Status</span>
                <span>Cash</span>
                <span />
              </div>
              {recent.map((s) => (
                <button
                  className="session"
                  key={s.id}
                  onClick={() => open(s.id)}
                >
                  <b>
                    <Icon name="car" />
                    {s.vehicle}
                  </b>
                  <span>{time(s.entry)}</span>
                  <span>
                    <i className={s.status}>{states[s.status]}</i>
                  </span>
                  <span>{s.fee === undefined ? "—" : money(s.fee)}</span>
                  <Icon name="arrow" />
                </button>
              ))}
            </>
          ) : (
            <p>Choose a space to create your first demo ticket.</p>
          )}
        </section>
      </div>
    </>
  );
}
