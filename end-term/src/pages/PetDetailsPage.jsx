import { useState, useMemo } from "react";
import { Link, useParams, useLocation } from "react-router-dom";
import { usePet } from "../hooks/usePets";
import { useShortlist } from "../hooks/useShortlist";
import { useProfile } from "../hooks/useProfile";
import { useBooking } from "../hooks/useBooking";
import { buildProfileQuery } from "../utils/query";
import { formatDate, show } from "../utils/format";
import { SPECIES_EMOJI } from "../constants";
import StatusMessage from "../components/StatusMessage";
import MatchBadge from "../components/MatchBadge";
import VisitForm from "../components/VisitForm";

// The key makes React start a fresh page when the address changes to another pet.
export default function PetDetailsPage() {
  const { id } = useParams();
  return <PetDetails key={id} id={id} />;
}

const yesNo = (value) => (value ? "Yes" : "No");

function PetDetails({ id }) {
  const { profile } = useProfile();
  const profileQuery = useMemo(() => buildProfileQuery(profile), [profile]);
  const { pet, status, error, reload } = usePet(id, profileQuery);
  const shortlist = useShortlist();
  const booking = useBooking(pet ?? { id });
  const location = useLocation();
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");

  const back = (
    <p>
      <Link to="/pets">← All pets</Link>
    </p>
  );

  if (!pet) {
    if (status === "failed") {
      const missing = error === "Item not found";
      return (
        <div className="stack">
          {back}
          <StatusMessage
            kind={missing ? "empty" : "error"}
            message={missing ? `There is no pet with the id "${id}".` : `Could not load this pet: ${error}`}
            action={missing ? undefined : { label: "Try again", onClick: reload }}
          />
        </div>
      );
    }
    return (
      <div className="stack">
        {back}
        <StatusMessage kind="loading" message="Loading the pet…" />
      </div>
    );
  }

  async function book(values) {
    setSaving(true);
    setFormError("");
    try {
      await booking.book(values);
    } catch (err) {
      setFormError(typeof err === "string" ? err : err.message);
    } finally {
      setSaving(false);
    }
  }

  let visitPanel;
  if (!booking.signedIn) {
    visitPanel = (
      <p>
        <Link to="/login" state={{ from: location.pathname }}>
          Log in
        </Link>{" "}
        to book a visit and keep a shortlist.
      </p>
    );
  } else if (!booking.loaded) {
    visitPanel =
      booking.status === "failed" ? (
        <StatusMessage kind="error" message={`Could not load your visits: ${booking.error}`} action={{ label: "Try again", onClick: booking.reload }} />
      ) : (
        <StatusMessage kind="loading" message="Loading your visits…" />
      );
  } else {
    const mine = booking.visits.find((visit) => visit.petId === pet.id && visit.date >= booking.today);
    visitPanel = mine ? (
      <p>
        You have a visit booked: <strong>{formatDate(mine.date)} at {mine.time}</strong>. <Link to="/visits">Manage my visits</Link>
      </p>
    ) : (
      <VisitForm title="Book a visit" petId={pet.id} visits={booking.visits} today={booking.today} saving={saving} error={formError} onSubmit={book} />
    );
  }

  const { match } = pet;

  return (
    <div className="stack">
      {back}
      <div className="details-head">
        <div className={`details-avatar avatar ${pet.species.replace(" ", "-").toLowerCase()}`} aria-hidden="true">
          {SPECIES_EMOJI[pet.species] ?? "🐾"}
        </div>
        <div className="stack">
          <h1>{pet.name}</h1>
          <p className="meta">{pet.description}</p>
          <dl className="facts">
            <div><dt>Species</dt><dd>{show(pet.species)}</dd></div>
            <div><dt>Breed</dt><dd>{show(pet.breed)}</dd></div>
            <div><dt>Gender</dt><dd>{show(pet.gender)}</dd></div>
            <div><dt>Age</dt><dd>{pet.ageYears} years ({pet.ageGroup})</dd></div>
            <div><dt>Size</dt><dd>{show(pet.size)}</dd></div>
            <div><dt>Energy</dt><dd>{pet.energy} of 5</dd></div>
            <div><dt>Good with kids</dt><dd>{yesNo(pet.goodWithKids)}</dd></div>
            <div><dt>Good with pets</dt><dd>{yesNo(pet.goodWithPets)}</dd></div>
            <div><dt>Hypoallergenic</dt><dd>{yesNo(pet.hypoallergenic)}</dd></div>
            <div><dt>House-trained</dt><dd>{yesNo(pet.trained)}</dd></div>
            <div><dt>Vaccinated</dt><dd>{yesNo(pet.vaccinated)}</dd></div>
            <div><dt>Shelter</dt><dd>{show(pet.shelter)}</dd></div>
            <div><dt>Arrived</dt><dd>{formatDate(pet.arrivedOn)}</dd></div>
            <div><dt>Personality</dt><dd>{pet.traits.join(", ")}</dd></div>
          </dl>
          {shortlist.signedIn && (
            <div className="actions">
              <button className={shortlist.isSaved(pet.id) ? "fav saved" : "fav"} onClick={() => shortlist.toggle(pet)} aria-pressed={shortlist.isSaved(pet.id)}>
                {shortlist.isSaved(pet.id) ? "♥ On your shortlist" : "♡ Add to shortlist"}
              </button>
            </div>
          )}
        </div>
      </div>

      <section className="panel">
        <h2>
          Your match {match && <MatchBadge score={match.score} />}
        </h2>
        {match ? (
          <div className="grid-2">
            <div>
              <h3>Why it fits</h3>
              {match.good.length ? <ul className="plain">{match.good.map((text) => <li key={text}>✓ {text}</li>)}</ul> : <p className="meta">Nothing stands out.</p>}
            </div>
            <div>
              <h3>Things to consider</h3>
              {match.concerns.length ? <ul className="plain">{match.concerns.map((text) => <li key={text}>! {text}</li>)}</ul> : <p className="meta">No concerns for your household.</p>}
            </div>
          </div>
        ) : (
          <p>
            <Link to="/match">Describe your home and lifestyle</Link> to see how well {pet.name} matches you.
          </p>
        )}
      </section>

      <section className="stack">{visitPanel}</section>
    </div>
  );
}
