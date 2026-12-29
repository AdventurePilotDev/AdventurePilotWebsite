import type { Metadata } from "next";
import { COPY } from "@/lib/copy";
import InstallPath from "../components/InstallPath";
import InstallHelpModal from "../components/InstallHelpModal";
import InteractSection from "../components/InteractSection";
import InfoModal from "../components/InfoModal";
import SettingsGuide from "../components/SettingsGuide";
import SettingsPathModal from "../components/SettingsPathModal";
import ReferralLink from "../components/ReferralLink";

export const metadata: Metadata = {
  title: "Getting Started",
  description: COPY.GS_INTRO,
  alternates: { canonical: "/getting-started" },
};

export default function GettingStarted() {
  return (
    <main>
      <header>
        <div className="container">
          <span className="kicker">Getting Started</span>
          <h1>
            Ready to start a{" "}
            <span className="swipe">new adventure?</span>
          </h1>
          <p className="hero-sub">{COPY.GS_INTRO}</p>
          <p className="hero-ref">
            {COPY.REFERRAL_HERO_PRE}
            <ReferralLink className="ref-link">
              {COPY.REFERRAL_HERO_LINK}
            </ReferralLink>
            {COPY.REFERRAL_HERO_POST}
          </p>
        </div>
      </header>

      <section>
        <div className="container">
          <div className="cards">
            <article className="card card-featured reveal">
              <span className="spark spark-md" />
              <span className="spark spark-lg" />
              <span className="spark spark-sm" />
              <span className="chip-lg">DEV</span>
              <span className="tag-1">1.0</span>
              <h3>{COPY.BRANCH_DEV.heading}</h3>
              <p>{COPY.BRANCH_DEV.body}</p>
              <InstallPath path={COPY.BRANCH_DEV.install} />
              <span className="meta">{COPY.BRANCH_DEV.meta}</span>
            </article>
            <article className="card reveal">
              <span className="chip-lg">STG</span>
              <span className="tag-1">1.0</span>
              <h3>{COPY.BRANCH_STG.heading}</h3>
              <p>{COPY.BRANCH_STG.body}</p>
              <InstallPath path={COPY.BRANCH_STG.install} />
              <span className="meta">{COPY.BRANCH_STG.meta}</span>
            </article>
            <article className="card reveal">
              <span className="chip-lg">REL</span>
              <span className="tag-1">1.0</span>
              <h3>{COPY.BRANCH_REL.heading}</h3>
              <p>{COPY.BRANCH_REL.body}</p>
              <InstallPath path={COPY.BRANCH_REL.install} />
              <span className="meta">{COPY.BRANCH_REL.meta}</span>
            </article>
          </div>
          <InteractSection />
          <SettingsGuide />
          <div className="disclaimer-block reveal">
            <p>{COPY.DISCLAIMER_FULL}</p>
          </div>
        </div>
      </section>
      <InstallHelpModal />
      <InfoModal />
      <SettingsPathModal />
    </main>
  );
}