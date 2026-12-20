import PortalForm from "../components/PortalForm";

export default function Contribute() {
  return (
    <main>
      <header style={{ paddingBottom: 60 }}>
        <div className="container">
          <span className="kicker">Contribute</span>
          <h1>
            Share <span className="swipe">your voice</span>
          </h1>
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