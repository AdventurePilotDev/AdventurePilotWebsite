import type { Metadata } from "next";
import { COPY } from "@/lib/copy";
import { getEntries } from "@/lib/content";
import EmptyState from "../components/EmptyState";
import EntryList from "../components/EntryList";

export const metadata: Metadata = {
  title: "Models",
  description: COPY.MODELS_INTRO,
  alternates: { canonical: "/models" },
};

export default function Models() {
  const entries = getEntries("models");
  return (
    <main>
      <header>
        <div className="container">
          <span className="kicker">Models</span>
          <h1>
            Models are the
            <br />
            <span className="swipe">Driving agents</span>
            <br />
            behind AdventurePilot
          </h1>
          <p className="hero-sub">{COPY.MODELS_INTRO}</p>
        </div>
      </header>

      <section>
        <div className="container">
          {entries.length === 0 ? (
            <EmptyState
              heading={COPY.BLOG_EMPTY_HEADING}
              linkHref="/contribute"
              linkLabel="Contribute a review →"
            />
          ) : (
            <EntryList kind="models" entries={entries} />
          )}
          <div className="disclaimer-block reveal">
            <p>{COPY.DISCLAIMER_FULL}</p>
          </div>
        </div>
      </section>
    </main>
  );
}