import { COPY } from "@/lib/copy";
import { getEntries } from "@/lib/content";
import EmptyState from "./components/EmptyState";
import CardAuthor from "./components/CardAuthor";

export default function Home() {
  const models = getEntries("models").slice(0, 3);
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
              body="Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore."
              linkHref="/contribute"
              linkLabel="Contribute a review →"
            />
          ) : (
            <>
              <div className="cards">
                {models.map((m) => (
                  <a
                    className="card reveal"
                    href={`/models/${m.slug}`}
                    key={m.slug}
                  >
                    <img
                      className="diamond-icon"
                      src="/ap_logo_diamond.png"
                      alt=""
                    />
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
            <EmptyState
              heading={COPY.BLOG_EMPTY_HEADING}
              body="Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore."
              linkHref="/blog"
              linkLabel="Lorem ipsum →"
            />
          ) : (
            <div className="cards">
              {posts.map((p) => (
                <a
                  className="card reveal"
                  href={`/blog/${p.slug}`}
                  key={p.slug}
                >
                  <img className="diamond-icon" src="/ap_logo_diamond.png" alt="" />
                  <h3>{p.title}</h3>
                  <p>{p.excerpt}</p>
                  <CardAuthor author={p.author} />
                  <span className="meta">POST · {p.date || "LOREM"}</span>
                </a>
              ))}
            </div>
          )}
        </div>
      </section>

      <div className="shop-band" id="shop">
        <div className="container">
          <h2 className="reveal">Lorem ipsum dolor</h2>
          <p className="reveal">
            Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do
            eiusmod tempor incididunt ut labore et dolore.
          </p>
          <a className="btn-gold reveal" href="/shop">
            Lorem ipsum
          </a>
        </div>
      </div>
    </main>
  );
}