import NavLink from "./NavLink";
import { COPY } from "@/lib/copy";

export default function Header() {
  return (
    <nav>
      <div className="nav-inner">
        <a className="brand" href="/">
          <img src="/ap_logo_diamond.png" alt="AdventurePilot" />
          <span>AdventurePilot</span>
        </a>
        <div className="nav-links">
          <NavLink href="/getting-started">Getting Started</NavLink>
          <NavLink href="/models">Models</NavLink>
          <NavLink href="/blog">Blog</NavLink>
          <NavLink href="/shop">Shop</NavLink>
          <NavLink href="/contribute">Contribute</NavLink>
          <a
            className="cta"
            href={COPY.GITHUB_URL}
            target="_blank"
            rel="noopener noreferrer"
          >
            GitHub
          </a>
        </div>
      </div>
    </nav>
  );
}