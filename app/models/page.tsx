import { COPY } from "@/lib/copy";
import { getEntries } from "@/lib/content";
import EmptyState from "../components/EmptyState";
import CardAuthor from "../components/CardAuthor";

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
              body="Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore."
              linkHref="/contribute"
              linkLabel="Contribute a review →"
            />
          ) : (
            <div className="cards">
              {entries.map((m) => (
                <a
                  className="card reveal"
                  href={`/models/${m.slug}`}
                  key={m.slug}
                >
                  <img className="diamond-icon" src="/ap_logo_diamond.png" alt="" />
                  <h3>{m.title}</h3>
                  {typeof m.rating === "number" && (
                    <div className="card-stars">
                      {"★".repeat(m.rating)}
                      <span className="star-off">
                        {"★".repeat(5 - m.rating)}
                      </span>
                    </div>
                  )}
                  <p>{m.excerpt}</p>
                  <CardAuthor author={m.author} />
                  <span className="meta">MODEL · {m.date || "LOREM"}</span>
                </a>
              ))}
            </div>
          )}
          <div className="disclaimer-block reveal">
            <p>{COPY.DISCLAIMER_FULL}</p>
          </div>
        </div>
      </section>
    </main>
  );
}