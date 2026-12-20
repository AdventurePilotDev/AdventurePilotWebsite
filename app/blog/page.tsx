import { getEntries } from "@/lib/content";
import RoadClosed from "../components/RoadClosed";
import CardAuthor from "../components/CardAuthor";

export default function Blog() {
  const posts = getEntries("blog");
  if (posts.length === 0) return <RoadClosed />;
  return (
    <main>
      <header>
        <div className="container">
          <span className="kicker">Blog</span>
          <h1>Latest Blog Posts</h1>
        </div>
      </header>
      <section>
        <div className="container">
          <div className="cards">
            {posts.map((p) => (
              <a className="card reveal" href={`/blog/${p.slug}`} key={p.slug}>
                <img
                  className="diamond-icon"
                  src="/ap_logo_diamond.png"
                  alt=""
                />
                <h3>{p.title}</h3>
                <p>{p.excerpt}</p>
                <CardAuthor author={p.author} />
                <span className="meta">POST · {p.date || "LOREM"}</span>
              </a>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}