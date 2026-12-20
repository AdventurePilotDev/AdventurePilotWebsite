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
          <a href="#">Lorem</a>
          <a href="#">Ipsum</a>
          <a href="#">Dolor</a>
          <a href="#">GitHub</a>
        </div>
        <span className="copy">© 2026 · Lorem ipsum</span>
      </div>
      <div className="container">
        <p className="disclaimer">{COPY.DISCLAIMER_SHORT}</p>
      </div>
    </footer>
  );
}