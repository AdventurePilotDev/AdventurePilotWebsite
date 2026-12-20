import { COPY } from "@/lib/copy";
import { getEntries } from "@/lib/content";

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
          <div className="cards">
            {entries.map((m) => (
              <article className="card reveal" key={m.slug}>
                <img className="diamond-icon" src="/ap_logo_diamond.png" alt="" />
                <h3>{m.title}</h3>
                <p>{m.excerpt}</p>
                <span className="meta">MODEL · {m.date || "LOREM"}</span>
              </article>
            ))}
          </div>
          <div className="disclaimer-block reveal">
            <p>{COPY.DISCLAIMER_FULL}</p>
          </div>
        </div>
      </section>
    </main>
  );
}