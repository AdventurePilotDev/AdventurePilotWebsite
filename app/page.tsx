import type { Metadata } from "next";
import { COPY } from "@/lib/copy";
import { getEntries } from "@/lib/content";
import EmptyState from "./components/EmptyState";
import EntryCard from "./components/EntryCard";

// title/description/OG inherit the root layout; the canonical keeps the
// workers.dev twin from reading as duplicate content
export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export default function Home() {
  // The "works best" teaser shows only highly-rated models (4 stars and up);
  // unrated or sub-4 entries don't belong under that claim.
  const models = getEntries("models")
    .filter((m) => typeof m.overall === "number" && m.overall >= 4)
    .slice(0, 3);
  const posts = getEntries("blog").slice(0, 3);
  return (
    <main>
      <header>
        <div className="container hero-grid">
          <div>
            <span className="sticker">{COPY.HERO_STICKER}</span>
            <h1>
              Experience <span className="swipe">Openpilot 1.0</span> with
              AdventurePilot
            </h1>
            <p className="hero-sub">{COPY.HERO_SUB}</p>
            <div className="btn-row">
              <a className="btn-ink" href="/getting-started">
                {COPY.CTA_PRIMARY}
              </a>
              <a className="btn-line" href="/models">
                {COPY.CTA_SECONDARY}
              </a>
            </div>
          </div>
          <div className="hero-logo-wrap">
            <img src="/ap_logo_diamond.png" alt="AdventurePilot" />
          </div>
        </div>
      </header>

      <div className="container">
        <div className="road-divider">
          <span className="line" />
          <span className="diamond" />
          <span className="line" />
        </div>
      </div>

      <section id="models">
        <div className="container">
          <div className="reveal">
            <span className="kicker">Models</span>
            <h2>
              Models that work best
              <br />
              with AdventurePilot
            </h2>
          </div>
          {models.length === 0 ? (
            <EmptyState
              heading={COPY.BLOG_EMPTY_HEADING}
              linkHref="/contribute"
              linkLabel="Contribute a review →"
            />
          ) : (
            <>
              <div className="cards">
                {models.map((m) => (
                  <EntryCard key={m.slug} entry={m} kind="models" reveal />
                ))}
              </div>
              <div className="models-more reveal">
                <a href="/models">View all models →</a>
              </div>
            </>
          )}
        </div>
      </section>

      <section id="getting-started">
        <div className="container">
          <div className="gs-strip reveal">
            <span className="kicker">Getting Started</span>
            <div className="gs-chips">
              <span className="chip chip-hot">DEV</span>
              <span className="chip">STG</span>
              <span className="chip">REL</span>
            </div>
            <p className="gs-line">{COPY.GS_STRIP_LINE}</p>
            <a className="gs-link" href="/getting-started">
              Getting Started →
            </a>
          </div>
        </div>
      </section>

      <section id="blog">
        <div className="container">
          <div className="reveal">
            <span className="kicker">Blog</span>
            <h2>{COPY.BLOG_HEADING}</h2>
          </div>
          {posts.length === 0 ? (
            <EmptyState heading={COPY.BLOG_EMPTY_HEADING} />
          ) : (
            <div className="cards">
              {posts.map((p) => (
                <EntryCard key={p.slug} entry={p} kind="blog" reveal />
              ))}
            </div>
          )}
          <div className="models-more reveal">
            <a href="/blog">View all blog posts →</a>
          </div>
        </div>
      </section>

      <div className="cta-band" id="discord">
        <div className="container">
          <h2 className="reveal">{COPY.DISCORD_HEADING}</h2>
          <p className="reveal">{COPY.DISCORD_SUB}</p>
          <a
            className="btn-gold reveal"
            href={COPY.DISCORD_URL}
            target="_blank"
            rel="noopener noreferrer"
          >
            {COPY.DISCORD_CTA}
          </a>
        </div>
      </div>
    </main>
  );
}