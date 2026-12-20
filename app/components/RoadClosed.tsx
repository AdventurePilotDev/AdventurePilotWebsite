import WipNote from "./WipNote";

export default function RoadClosed() {
  return (
    <>
      <div className="barricade" style={{ marginTop: 66 }} />
      <main className="rc-main">
        <div className="container">
          <div className="sign">
            <span className="sign-logo-wrap">
              <img
                className="sign-logo"
                src="/ap_logo_diamond.png"
                alt="AdventurePilot"
              />
              <span className="barrier" aria-hidden="true" />
            </span>
            <h1>
              <span className="swipe">Road Closed</span>
            </h1>
            <WipNote />
            <a className="btn" href="/">
              Back to the highway →
            </a>
          </div>
        </div>
      </main>
      <div className="barricade" />
    </>
  );
}