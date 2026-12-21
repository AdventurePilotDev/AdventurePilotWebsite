"use client";

import { useEffect, useState } from "react";

/**
 * Install illustrations modal (getting-started page). Opens when an
 * InstallPath button dispatches "ap-help" with the branch path; both
 * device screens then show that URL.
 *
 * The illustrations are schematic device screens — on-screen text is
 * verbatim from the device software (mici_setup.py / tici_setup.py).
 * Prototype: prototypes/concept-2-getting-started.html and
 * public/prototype/install-flow.html.
 */

const Arrow = () => (
  <svg width="46" height="24" viewBox="0 0 46 24">
    <path
      d="M0 12 H34 M26 4 L36 12 L26 20"
      fill="none"
      stroke="#101013"
      strokeWidth="3"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const KnobArrow = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M3 10 H12 V4 L21 12 L12 20 V14 H3 Z" />
  </svg>
);

export default function InstallHelpModal() {
  const [branch, setBranch] = useState<string | null>(null);

  useEffect(() => {
    const onHelp = (e: Event) =>
      setBranch((e as CustomEvent<string>).detail);
    window.addEventListener("ap-help", onHelp);
    return () => window.removeEventListener("ap-help", onHelp);
  }, []);

  useEffect(() => {
    if (!branch) return;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setBranch(null);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [branch]);

  if (!branch) return null;

  return (
    <div
      className="help-modal"
      role="dialog"
      aria-modal="true"
      aria-label="Install illustrations"
    >
      <div className="help-overlay" onClick={() => setBranch(null)} />
      <div className="help-panel">
        <button
          type="button"
          className="help-close"
          aria-label="Close"
          onClick={() => setBranch(null)}
        >
          ×
        </button>

        {/* comma 4: 1.9" OLED, 536x240 — slider flow, then URL */}
        <section className="device-block c4">
          <div className="device-head">
            <span className="device-chip">comma 4</span>
          </div>
          <div className="steps">
            <div className="step">
              <div className="step-top">
                <span className="step-num">1</span>
              </div>
              <div className="screen slim">
                <div className="slider-stack">
                  <div className="slider">
                    <span className="label">
                      slide to install
                      <br />
                      openpilot
                    </span>
                    <span className="knob">
                      <KnobArrow />
                    </span>
                  </div>
                  <div className="slider gold">
                    <span className="label">
                      slide to install
                      <br />
                      custom software
                    </span>
                    <span className="knob">
                      <KnobArrow />
                    </span>
                  </div>
                </div>
              </div>
            </div>
            <div className="arrow">
              <Arrow />
            </div>
            <div className="step">
              <div className="step-top">
                <span className="step-num">2</span>
              </div>
              <div className="screen slim">
                <span className="screen-sub">custom software URL...</span>
                <div className="field">
                  {branch}
                  <span className="caret" />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* comma 3X: 6", 2:1 — radio, warning, URL */}
        <section className="device-block">
          <div className="device-head">
            <span className="device-chip">comma 3X</span>
          </div>
          <div className="steps">
            <div className="step">
              <div className="step-top">
                <span className="step-num">1</span>
              </div>
              <div className="screen">
                <span className="screen-title">Choose Software to Use</span>
                <div className="radio-row">
                  <span className="radio" />
                  <span className="txt">openpilot</span>
                </div>
                <div className="radio-row">
                  <span className="radio on" />
                  <span className="txt">Custom Software</span>
                </div>
                <span className="btn-mock">Continue</span>
              </div>
            </div>
            <div className="arrow">
              <Arrow />
            </div>
            <div className="step">
              <div className="step-top">
                <span className="step-num">2</span>
              </div>
              <div className="screen">
                <span className="warn-title">WARNING: Custom Software</span>
                <span className="warn-body">
                  Use caution when installing third-party software.
                  <br />
                  ⚠️ It has not been tested by comma.
                  <br />
                  ⚠️ It may not comply with relevant safety standards.
                  <br />
                  ⚠️ It may cause damage to your device and/or vehicle.
                </span>
                <span className="btn-mock">Scroll to continue</span>
              </div>
            </div>
            <div className="arrow">
              <Arrow />
            </div>
            <div className="step">
              <div className="step-top">
                <span className="step-num">3</span>
              </div>
              <div className="screen">
                <span className="screen-title">Enter URL</span>
                <span className="screen-sub">for Custom Software</span>
                <div className="field">
                  {branch}
                  <span className="caret" />
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}