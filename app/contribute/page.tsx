import PortalForm from "../components/PortalForm";

export default function Contribute() {
  return (
    <main>
      <header>
        <div className="container">
          <span className="kicker">Contribute</span>
          <h1>
            Share <span className="swipe">your voice</span>
          </h1>
        </div>
      </header>
      <section>
        <div className="container">
          <PortalForm />
        </div>
      </section>
    </main>
  );
}