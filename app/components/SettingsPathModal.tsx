"use client";

import { useEffect, useState } from "react";
import { COPY } from "@/lib/copy";
import {
  SETTINGS,
  type C4HomeRow,
  type C4Step,
  type C4SubRow,
  type SettingEntry,
  type X3Step,
} from "@/lib/settings";

/**
 * Settings-path modal: schematic device screens showing how to reach a
 * setting (comma 4 side-scroll strips, comma 3X menu lists), data-driven
 * from content/settings.json `path` blocks. On-screen row labels are
 * verbatim from the fork's UI source; neighbors are blurred on purpose —
 * sub-menu placement shifts between builds, so only the target is literal.
 *
 * Opens when a SettingsGuide row's ? dispatches "ap-path" with the entry name.
 */

/* own ink-line glyphs for the comma 4 home categories: the comma UI icon
   assets are Git-LFS pointers AND comma brand assets, never bundle them.
   Home-level categories only — real comma 4 sub-menus carry no icons, per
   selfdrive/ui/mici. */
const IconSprite = () => (
  <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true">
    <symbol id="ic-wheel" viewBox="0 0 24 24">
      <circle cx="12" cy="12" r="9" />
      <circle cx="12" cy="12" r="3" />
      <path d="M12 9V3M9.4 13.5 4.2 16.5M14.6 13.5l5.2 3" />
    </symbol>
    <symbol id="ic-models" viewBox="0 0 24 24">
      <rect x="7" y="7" width="10" height="10" rx="2" />
      <path d="M10 7V4M14 7V4M10 20v-3M14 20v-3M7 10H4M7 14H4M17 10h3M17 14h3" />
    </symbol>
    <symbol id="ic-network" viewBox="0 0 24 24">
      <path d="M5 9.5a10 10 0 0 1 14 0M8 13a6 6 0 0 1 8 0M12 17v.01" />
    </symbol>
    <symbol id="ic-device" viewBox="0 0 24 24">
      <rect x="3" y="8" width="18" height="9" rx="2" />
      <path d="M12 12v.01" />
    </symbol>
    <symbol id="ic-developer" viewBox="0 0 24 24">
      <rect x="3" y="4" width="18" height="16" rx="2" />
      <path d="m7 9 3 3-3 3" />
      <path d="M13 15h4" />
    </symbol>
  </svg>
);

/* comma 4 sub-menu controls, per selfdrive/ui/mici/widgets/button.py */
const C4Control = ({ row }: { row: C4SubRow }) => {
  if (row.ctrl === "multi") {
    const pills = [];
    for (let p = 0; p < (row.n ?? 0); p++) {
      pills.push(
        <span className={p === row.at ? "pill on" : "pill"} key={p} />
      );
    }
    return <span className="card-ctrl leds">{pills}</span>;
  }
  if (row.ctrl === "step") {
    return <span className="card-ctrl valtext">{row.val}</span>;
  }
  if (row.ctrl === "toggle") {
    return (
      <span className="card-ctrl">
        <span className={row.on ? "pill on" : "pill"} />
      </span>
    );
  }
  return null;
};

const C4Card = ({ row, hi }: { row: C4HomeRow | C4SubRow; hi: boolean }) => {
  if ("ic" in row && row.ic) {
    return (
      <div className={hi ? "scroll-card hi" : "scroll-card"}>
        <span className="tile">
          <svg className="tile-ic" aria-hidden="true">
            <use href={"#" + row.ic} />
          </svg>
        </span>
        <span className="clabel">{row.name}</span>
      </div>
    );
  }
  return (
    <div className={hi ? "scroll-card sub hi" : "scroll-card sub"}>
      <span className="clabel">{row.name}</span>
      <C4Control row={row as C4SubRow} />
    </div>
  );
};

const C4Steps = ({ steps }: { steps: C4Step[] }) => (
  <div className="steps">
    {steps.map((step, i) => (
      <div className="step" key={i}>
        <div className="step-top">
          <span className="step-num">{i + 1}</span>
        </div>
        <div className="screen slim path-screen">
          <span className="screen-sub">{step.screen}</span>
          <div className="scroll-strip">
            {step.rows.map((row, r) => (
              <C4Card row={row} hi={r === step.hi} key={row.name} />
            ))}
          </div>
        </div>
      </div>
    ))}
  </div>
);

const X3Steps = ({ steps }: { steps: X3Step[] }) => (
  <div className="steps">
    {steps.map((step, i) => (
      <div className="step" key={i}>
        <div className="step-top">
          <span className="step-num">{i + 1}</span>
        </div>
        <div className="screen">
          <span className="screen-title">{step.screen}</span>
          {step.rows.map((name, r) => (
            <div className={r === step.hi ? "menu-row hi" : "menu-row"} key={name}>
              <span>{name}</span>
              {r === step.hi ? (
                <span className="chev" aria-hidden="true">
                  ›
                </span>
              ) : null}
            </div>
          ))}
        </div>
      </div>
    ))}
  </div>
);

export default function SettingsPathModal() {
  const [name, setName] = useState<string | null>(null);

  useEffect(() => {
    const onPath = (e: Event) => setName((e as CustomEvent<string>).detail);
    window.addEventListener("ap-path", onPath);
    return () => window.removeEventListener("ap-path", onPath);
  }, []);

  useEffect(() => {
    if (!name) return;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setName(null);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [name]);

  const entry: SettingEntry | undefined = SETTINGS.settings.find(
    (f) => f.n === name
  );
  const path = entry?.path;
  if (!entry || !path) return null;

  return (
    <div className="help-modal" role="dialog" aria-modal="true" aria-label={`How to adjust ${entry.n}`}>
      <IconSprite />
      <div className="help-overlay" onClick={() => setName(null)} />
      <div className="help-panel info">
        <button
          type="button"
          className="help-close"
          aria-label="Close"
          onClick={() => setName(null)}
        >
          ×
        </button>
        <h3>
          {COPY.GS_PATH_TITLE} {entry.n}
        </h3>

        {path.c4 ? (
          <section className="device-block c4">
            <div className="device-head">
              <span className="device-chip">comma 4</span>
            </div>
            {path.c4.steps ? <C4Steps steps={path.c4.steps} /> : null}
            {path.c4.note ? (
              <p className="path-note">{path.c4.note}</p>
            ) : null}
            {path.c4.web ? (
              <p>
                <a
                  className="path-url"
                  href={path.c4.web}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {path.c4.web} ↗
                </a>
              </p>
            ) : null}
          </section>
        ) : null}

        {path.x3x ? (
          <section className="device-block">
            <div className="device-head">
              <span className="device-chip">comma 3X</span>
            </div>
            <X3Steps steps={path.x3x} />
          </section>
        ) : null}

        <p className="path-src">{COPY.GS_PATH_SRC}</p>
      </div>
    </div>
  );
}