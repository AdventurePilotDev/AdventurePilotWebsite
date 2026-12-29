"use client";

import { useEffect, useState } from "react";
import { COPY } from "@/lib/copy";
import { SETTINGS, type SettingEntry } from "@/lib/settings";


/**
 * Recommended-settings guide (getting-started page): harness wizard +
 * filtered feature index over content/settings.json. The harness answer
 * persists per visitor (localStorage); the ? dots open InfoModal (harness
 * clarifications) and SettingsPathModal (menu paths).
 *
 * h: "any" = every harness · "long" = needs longitudinal control ·
 *    "torque" = torque steering only (hidden on angle) · "angle" = angle only
 */

const HARNESS_KEY = "ap-gs-harness";
const CAT_ORDER = ["speed", "lane", "vehicle"] as const;

function applies(f: SettingEntry, harness: string | null): boolean {
  if (!harness) return f.h === "any";
  if (harness === "angle") return f.h !== "torque";
  if (harness === "long") return f.h === "any" || f.h === "long";
  return f.h === "any";
}

function PathDot({ name }: { name: string }) {
  return (
    <button
      type="button"
      className="help-dot"
      aria-label={`How to adjust ${name}`}
      onClick={() =>
        window.dispatchEvent(new CustomEvent("ap-path", { detail: name }))
      }
    >
      ?
    </button>
  );
}

export default function SettingsGuide() {
  const [harness, setHarness] = useState<string | null>(null);
  const [filter, setFilter] = useState<string>("rec");

  // restore the persisted harness answer after mount (never on the server —
  // the markup must not differ between SSR and first paint)
  useEffect(() => {
    try {
      setHarness(localStorage.getItem(HARNESS_KEY) || null);
    } catch {
      /* private mode etc.: guide still works, just unpersisted */
    }
  }, []);

  const pickHarness = (h: string) => {
    setHarness(h);
    try {
      localStorage.setItem(HARNESS_KEY, h);
    } catch {
      /* ignore */
    }
  };

  const rows = SETTINGS.settings.filter((f) => applies(f, harness));
  const filtered =
    filter !== "all" && filter !== "rec"
      ? rows.filter((f) => f.c === filter)
      : rows;
  const recNames = harness ? SETTINGS.recs[harness] ?? [] : [];
  // recs ordered by curation, not by feature-array order
  const recs = recNames
    .map((n) => filtered.find((f) => f.n === n))
    .filter((f): f is SettingEntry => Boolean(f));
  const groups: { title: string; rows: SettingEntry[]; withHow: boolean }[] =
    [];
  if (recs.length)
    groups.push({ title: "Start with these", rows: recs, withHow: true });
  for (const cat of CAT_ORDER) {
    const group = filtered.filter(
      (f) => f.c === cat && !recNames.includes(f.n)
    );
    if (group.length)
      groups.push({
        title: COPY.GS_SETTINGS_FILTERS[cat],
        rows: group,
        withHow: false,
      });
  }

  const emptyMsg = () => {
    if (!harness)
      return filter === "rec"
        ? COPY.GS_SETTINGS_EMPTY.REC_NO_HARNESS
        : COPY.GS_SETTINGS_EMPTY.NO_HARNESS;
    if (filter !== "all" && filter !== "rec")
      return COPY.GS_SETTINGS_EMPTY.CAT_NO_MATCH.replace(
        "{cat}",
        COPY.GS_SETTINGS_FILTERS[
          filter as keyof typeof COPY.GS_SETTINGS_FILTERS
        ].toLowerCase()
      ).replace(
        "{harness}",
        COPY.GS_HARNESS_NAMES[harness as keyof typeof COPY.GS_HARNESS_NAMES]
      );
    return COPY.GS_SETTINGS_EMPTY.NOTHING;
  };

  const row = (f: SettingEntry, withHow: boolean) => (
    <tr className="feat" key={f.n}>
      <td className="fname">{f.n}</td>
      <td className="fq">{f.path ? <PathDot name={f.n} /> : null}</td>
      <td className="fbranch">
        {f.t ? (
          <span className="ftag">
            {COPY.GS_BRANCH_TAGS[f.t as keyof typeof COPY.GS_BRANCH_TAGS]}
          </span>
        ) : (
          <span className="ftag">{COPY.GS_BRANCH_TAGS.all}</span>
        )}
      </td>
      <td className="fblurb">
        {f.b}
        {withHow && f.how ? <span className="fhow">{f.how}</span> : null}
      </td>
      <td className="fdocs">
        {f.d ? (
          <a
            href={COPY.GS_DOCS_BASE + f.d}
            target="_blank"
            rel="noopener noreferrer"
          >
            docs ↗
          </a>
        ) : null}
      </td>
    </tr>
  );

  const head = (
    <thead>
      <tr>
        <th>{COPY.GS_SETTINGS_COLS.setting}</th>
        <th className="fq-h" />
        <th>{COPY.GS_SETTINGS_COLS.branch}</th>
        <th>{COPY.GS_SETTINGS_COLS.does}</th>
        <th>{COPY.GS_SETTINGS_COLS.docs}</th>
      </tr>
    </thead>
  );

  return (
    <section className="gs-section reveal" id="recommended-settings">
      <span className="sec-kicker">{COPY.GS_SETTINGS_KICKER}</span>
      <h2>{COPY.GS_SETTINGS_TITLE}</h2>
      <p className="sec-sub">{COPY.GS_SETTINGS_SUB}</p>

      <div className="wizard">
        <p className="q">{COPY.GS_SETTINGS_WIZARD_Q}</p>
        <div className="opts">
          {(["base", "long", "angle"] as const).map((h) => (
            <div
              className={harness === h ? "harness-btn on" : "harness-btn"}
              key={h}
            >
              <button
                type="button"
                className="harness-opt"
                aria-pressed={harness === h}
                onClick={() => pickHarness(h)}
              >
                {COPY.GS_HARNESS_NAMES[h]}
              </button>
              {/* gold partition: separate tap region for the harness "?" —
                  never selects a harness */}
              <button
                type="button"
                className="harness-why"
                aria-label={
                  COPY.GS_HARNESS_WHYS[h as keyof typeof COPY.GS_HARNESS_WHYS]
                }
                onClick={() =>
                  window.dispatchEvent(new CustomEvent("ap-why", { detail: h }))
                }
              >
                ?
              </button>
            </div>
          ))}
        </div>
        <p className="hint">{COPY.GS_SETTINGS_WIZARD_HINT}</p>
      </div>

      <div className="filter-row">
        {(["rec", "all", ...CAT_ORDER] as const).map((c) => (
          <button
            type="button"
            className="fchip"
            key={c}
            aria-pressed={filter === c}
            onClick={() => setFilter(c)}
          >
            {COPY.GS_SETTINGS_FILTERS[c]}
          </button>
        ))}
      </div>

      <div className="feat-list">
        <table className="feat-table">
          {head}
          {filter === "rec" ? (
            recs.length ? (
              <tbody>{recs.map((f) => row(f, true))}</tbody>
            ) : (
              <tbody>
                <tr className="feat-empty">
                  <td colSpan={5}>{emptyMsg()}</td>
                </tr>
              </tbody>
            )
          ) : groups.length ? (
            groups.map((g) => (
              <tbody key={g.title}>
                <tr className="feat-group">
                  <th colSpan={5}>{g.title}</th>
                </tr>
                {g.rows.map((f) => row(f, g.withHow))}
              </tbody>
            ))
          ) : (
            <tbody>
              <tr className="feat-empty">
                <td colSpan={5}>{emptyMsg()}</td>
              </tr>
            </tbody>
          )}
        </table>
      </div>

      {harness === "base" ? (
        <p className="reassure">{COPY.GS_SETTINGS_BASE_NOTE}</p>
      ) : null}

      <p className="sec-foot">
        {COPY.GS_SETTINGS_FOOT}{" · "}
        <a
          href={COPY.GS_SETTINGS_FOOT_LINK_URL}
          target="_blank"
          rel="noopener noreferrer"
        >
          {COPY.GS_SETTINGS_FOOT_LINK}
        </a>
      </p>
    </section>
  );
}

