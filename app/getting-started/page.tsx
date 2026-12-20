import { COPY } from "@/lib/copy";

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
        </div>
      </header>

      <section>
        <div className="container">
          <p className="install-line">{COPY.INSTALL_LINE}</p>
          <div className="cards">
            <article className="card card-featured reveal">
              <span className="spark spark-md" />
              <span className="spark spark-lg" />
              <span className="spark spark-sm" />
              <span className="chip-lg">DEV</span>
              <span className="tag-1">1.0</span>
              <h3>{COPY.BRANCH_DEV.heading}</h3>
              <p>{COPY.BRANCH_DEV.body}</p>
              <div className="install">
                <code>{COPY.BRANCH_DEV.install}</code>
              </div>
              <span className="meta">{COPY.BRANCH_DEV.meta}</span>
            </article>
            <article className="card reveal">
              <span className="chip-lg">STG</span>
              <h3>{COPY.BRANCH_STG.heading}</h3>
              <p>{COPY.BRANCH_STG.body}</p>
              <div className="install">
                <code>{COPY.BRANCH_STG.install}</code>
              </div>
              <p className="install-note">{COPY.BRANCH_STG.installNote}</p>
              <span className="meta">{COPY.BRANCH_STG.meta}</span>
            </article>
            <article className="card reveal">
              <span className="chip-lg">REL</span>
              <h3>{COPY.BRANCH_REL.heading}</h3>
              <p>{COPY.BRANCH_REL.body}</p>
              <div className="install">
                <code>{COPY.BRANCH_REL.install}</code>
              </div>
              <span className="meta">{COPY.BRANCH_REL.meta}</span>
            </article>
          </div>
          <div className="disclaimer-block reveal">
            <p>{COPY.DISCLAIMER_FULL}</p>
          </div>
        </div>
      </section>
    </main>
  );
}