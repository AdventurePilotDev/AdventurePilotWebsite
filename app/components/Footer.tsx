import { COPY } from "@/lib/copy";

export default function Footer() {
  return (
    <footer>
      <div className="container foot">
        <a className="brand" href="/">
          <img src="/ap_logo_diamond.png" alt="" />
          <span>AdventurePilot</span>
        </a>
        <div className="foot-links">
          <a href="/getting-started">Getting Started</a>
          <a href="/models">Models</a>
          <a href="/blog">Blog</a>
          <a href="/shop">Shop</a>
          <a href="/contribute">Contribute</a>
          <a
            href={COPY.GITHUB_URL}
            target="_blank"
            rel="noopener noreferrer"
          >
            GitHub
          </a>
        </div>
        <span className="copy">© 2026 · AdventurePilot</span>
      </div>
      <div className="container">
        <p className="disclaimer">{COPY.DISCLAIMER_SHORT}</p>
      </div>
    </footer>
  );
}