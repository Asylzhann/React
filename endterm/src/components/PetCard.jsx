import { Link } from "react-router-dom";
import { SPECIES_EMOJI } from "../constants";
import MatchBadge from "./MatchBadge";

// One pet in the list. `onToggleShortlist` is missing for guests, so they see no shortlist button.
export default function PetCard({ pet, saved, onToggleShortlist }) {
  return (
    <article className="card pet-card">
      <div className={`avatar ${pet.species.replace(" ", "-").toLowerCase()}`} aria-hidden="true">
        {SPECIES_EMOJI[pet.species] ?? "🐾"}
      </div>
      <div className="card-top">
        <h3>
          <Link to={`/pets/${pet.id}`}>{pet.name}</Link>
        </h3>
        {pet.match && <MatchBadge score={pet.match.score} />}
      </div>
      <p className="meta">
        {pet.breed} · {pet.gender}
      </p>
      <p className="meta">
        {pet.ageGroup} · {pet.size} · {pet.shelter}
      </p>
      <p className="tags">
        {pet.goodWithKids && <span className="badge easy">Good with kids</span>}
        {pet.hypoallergenic && <span className="badge medium">Hypoallergenic</span>}
      </p>
      {onToggleShortlist && (
        <button type="button" className={saved ? "fav saved" : "fav"} onClick={() => onToggleShortlist(pet)} aria-pressed={saved}>
          {saved ? "♥ Shortlisted" : "♡ Shortlist"}
        </button>
      )}
    </article>
  );
}
