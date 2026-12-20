import PortalForm from "../components/PortalForm";

export default function Contribute() {
  return (
    <main>
      <header style={{ paddingBottom: 60 }}>
        <div className="container">
          <span className="kicker">Contribute</span>
          <h1>
            Share a <span className="swipe">model review</span>
          </h1>
          <p className="hero-sub" style={{ margin: "26px 0 0" }}>
            AdventurePilot contributors have spent countless hours driving
            different models. Their experiences can help inform what might work
            best for you.
          </p>
        </div>
      </header>
      <section style={{ paddingTop: 24 }}>
        <div className="container" style={{ maxWidth: 760 }}>
          <PortalForm />
        </div>
      </section>
    </main>
  );
}