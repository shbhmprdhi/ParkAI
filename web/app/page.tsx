"use client";
import { useState } from "react";
import { DemoPos } from "./demo-pos";
import { DemoReports } from "./demo-reports";
import { DemoVault } from "./demo-vault";
import tokens from "../../shared/design/tokens.json";
import type { CSSProperties } from "react";

import { Icon } from "./icons";
import { Overview } from "./overview";
import { Owner } from "./owner";
import { useEffect } from "react";
const sections = {
  Overview: "Parking overview",
  Operations: "Entry & checkout",
  Reports: "Parking reports",
  Access: "Owner access",
  Devices: "Devices",
  Evidence: "Evidence & review",
  "Data Vault": "Data Vault",
  Settings: "Settings",
};
type Section = keyof typeof sections;
export default function Console() {
  const [section, setSection] = useState<Section>("Overview");
  const [light, setLight] = useState(false);
  const [ticket, setTicket] = useState(""),
    [vehicle, setVehicle] = useState<string>();
  const [now, setNow] = useState("");
  useEffect(() => {
    if (location.search.includes("code=") || location.search.includes("error="))
      setSection("Access");
    try {
      setLight(localStorage.getItem("parkai.theme") === "light");
    } catch {}
    function tick() {
      setNow(
        new Date().toLocaleDateString("en-IN", {
          weekday: "long",
          day: "numeric",
          month: "long",
          year: "numeric",
          timeZone: "Asia/Kolkata",
        }),
      );
    }
    tick();
    const timer = setInterval(tick, 60000);
    return () => clearInterval(timer);
  }, []);
  function theme() {
    setLight(!light);
    try {
      localStorage.setItem("parkai.theme", light ? "dark" : "light");
    } catch {}
  }
  function go(next: Section, id = "", v?: string) {
    setTicket(id);
    setVehicle(v);
    setSection(next);
    window.scrollTo(0, 0);
  }
  const palette = light
    ? {
        ...tokens,
        canvas: tokens.lightCanvas,
        surface: tokens.lightSurface,
        text: tokens.lightText,
        muted: tokens.lightMuted,
        primary: tokens.lightPrimary,
        outline: tokens.lightOutline,
        elevated: "#D3E0EA",
      }
    : {
        ...tokens,
        canvas: "#0a0f19",
        surface: "#121b2a",
        outline: "#263244",
        elevated: "#1a273b",
        primary: "#83afff",
      };
  const style = Object.fromEntries(
    Object.entries(palette).map(([k, v]) => ["--" + k, v]),
  ) as CSSProperties;
  return (
    <div className="shell" style={style} data-theme={light ? "light" : "dark"}>
      <aside>
        <div className="brand">
          <span className="mark">
            <b>P</b>
          </span>
          Park<span>AI</span>
        </div>
        <nav aria-label="Console navigation">
          {(
            [
              "Overview",
              "Operations",
              "Reports",
              "Evidence",
              "Devices",
              "Access",
              "Data Vault",
              "Settings",
            ] as Section[]
          ).map((name, i) => (
            <div key={name}>
              {(i === 0 || i === 4) && (
                <div className="navlabel">
                  {i === 0 ? "Workspace" : "Management"}
                </div>
              )}
              <button
                aria-current={section === name ? "page" : undefined}
                onClick={() => go(name)}
              >
                <Icon name={name} />
                {name}
              </button>
            </div>
          ))}
        </nav>
        <div className="sidefoot">
          <div className="workspace-avatar">
            <Icon name="Devices" />
          </div>
          <div>
            ParkAI for Android
            <small>
              <a href="https://github.com/shbhmprdhi/ParkAI/releases/tag/android-v0.1.0-alpha.11">
                Get beta ↗
              </a>
            </small>
          </div>
        </div>
      </aside>
      <main>
        <header>
          <div className="crumb">
            <Icon name="parking" /> ParkAI <span>/</span> {section}
          </div>
          <div className="top-actions">
            <span className="status">
              <i />
              {section === "Access" ? "Owner portal" : "Demo workspace"}
            </span>
            <button
              className="icon-button"
              onClick={theme}
              aria-label={
                light ? "Switch to dark theme" : "Switch to light theme"
              }
            >
              <Icon name={light ? "moon" : "sun"} />
            </button>
          </div>
        </header>
        <div className="heading">
          <div>
            <h1>{sections[section]}</h1>
            {section === "Overview" && <p className="subtitle">{now} · IST</p>}
          </div>
          {section === "Overview" && (
            <button className="primary" onClick={() => go("Operations")}>
              <Icon name="plus" />
              New entry
            </button>
          )}
        </div>
        {section === "Overview" && (
          <Overview
            open={(id, v) => go("Operations", id, v)}
            reports={() => go("Reports")}
          />
        )}
        {section === "Operations" && (
          <DemoPos initial={ticket} preferred={vehicle} />
        )}
        {section === "Reports" && (
          <DemoReports openOperations={() => go("Operations")} />
        )}
        {section === "Data Vault" && <DemoVault />}
        {section === "Access" && <Owner />}
        {section === "Devices" && (
          <section className="panel detail">
            <h2>Standalone Android</h2>
            <p>
              Tickets on your phone stay on that device. Pairing and remote
              controls are unavailable.
            </p>
            <a href="https://github.com/shbhmprdhi/ParkAI/releases/tag/android-v0.1.0-alpha.11">
              Android beta and checksums ↗
            </a>
          </section>
        )}
        {section === "Evidence" && (
          <section className="panel detail">
            <h2>No connected evidence</h2>
            <p>
              Demo tickets contain no photos. Review local no-read tickets on
              the phone where they were created.
            </p>
            <button className="outline" onClick={() => go("Operations")}>
              Browse demo sessions
            </button>
          </section>
        )}
        {section === "Settings" && (
          <section className="panel detail">
            <h2>Appearance</h2>
            <button className="outline" onClick={theme}>
              Switch to {light ? "dark" : "light"} theme
            </button>
            <h2>Demo workspace</h2>
            <p>
              A new tab starts with synthetic tickets. To start empty, use Reset
              demo records in the session ledger. Existing tickets retain their
              original rate.
            </p>
            <button className="outline" onClick={() => go("Operations")}>
              Manage test records
            </button>{" "}
            <button className="quiet" onClick={() => go("Data Vault")}>
              Backup & restore
            </button>
          </section>
        )}
        {section !== "Access" && (
          <footer>
            Synthetic demo · Saved in this browser tab only · No Android sync
          </footer>
        )}
      </main>
    </div>
  );
}
