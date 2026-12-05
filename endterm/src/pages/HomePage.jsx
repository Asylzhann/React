import { Link } from "react-router-dom";
import hero from "../assets/hero.svg";

export default function HomePage() {
  return (
    <div className="stack">
      <section className="hero">
        <div className="hero-text">
          <h1>Find the pet that fits your life</h1>
          <p>
            PawMatch scores every shelter pet for your home, children, allergies and lifestyle, explains the score, and lets you book a visit to
            meet the pets that suit you best.
          </p>
          <div className="actions">
            <Link className="button primary" to="/pets">
              Browse pets
            </Link>
            <Link className="button" to="/match">
              Match me
            </Link>
            <Link className="button" to="/dashboard">
              Dashboard
            </Link>
          </div>
        </div>
        <img className="hero-image" src={hero} alt="A paw print inside a heart" />
      </section>

      <section className="grid-3">
        <div className="panel">
          <h3>Search 120+ pets</h3>
          <p className="meta">Filter by species, size, age, gender, shelter and temperament needs. Your search lives in the address, so you can share it.</p>
        </div>
        <div className="panel">
          <h3>Get your match score</h3>
          <p className="meta">Describe your home once. Every pet gets a score from 0 to 100 with the reasons it fits or does not.</p>
        </div>
        <div className="panel">
          <h3>Book a visit</h3>
          <p className="meta">Pick a free time slot. The app checks the shelter rules and keeps your visits, shortlist and profile in your account.</p>
        </div>
      </section>
    </div>
  );
}
