import type { Metadata } from "next";
import { getEntries } from "@/lib/content";
import PortalForm from "../components/PortalForm";

export const metadata: Metadata = {
  title: "Contribute",
  description:
    "Submissions open a pull request against the website repo as you. A maintainer reviews it before anything ships.",
  alternates: { canonical: "/contribute" },
};

export default function Contribute() {
  // the rate-a-model picker lists the catalog at build time; new models
  // appear here after their proposal PR merges. Full entries (not just
  // slug/title) so the preview can render the real ModelCard.
  const models = getEntries("models");
  return (
    <main>
      <header>
        <div className="container">
          <span className="kicker">Contribute</span>
          <h1>
            Share <span className="swipe">your voice</span>
          </h1>
        </div>
      </header>
      <section>
        <div className="container">
          <PortalForm models={models} />
        </div>
      </section>
    </main>
  );
}