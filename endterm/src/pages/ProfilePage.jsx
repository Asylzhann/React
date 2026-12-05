import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useShortlist } from "../hooks/useShortlist";
import { useProfile } from "../hooks/useProfile";
import { useVisits } from "../hooks/useVisits";
import { profileProgress } from "../utils/matching";
import { show } from "../utils/format";
import StatusMessage from "../components/StatusMessage";

// Shown only to logged-in users (see ProtectedRoute in App.jsx), so `user` is never null here.
export default function ProfilePage() {
  const { user, logout } = useAuth();
  const shortlist = useShortlist();
  const adopter = useProfile();
  const visits = useVisits();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleLogout() {
    setBusy(true);
    setError("");
    try {
      await logout(); // `user` becomes null and ProtectedRoute sends the visitor to /login
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  const provider = user.providerData?.[0]?.providerId === "google.com" ? "Google" : "Email and password";

  return (
    <div className="stack">
      <h1>Your profile</h1>
      <section className="panel">
        <dl className="facts">
          <div>
            <dt>Email</dt>
            <dd>{show(user.email)}</dd>
          </div>
          <div>
            <dt>Signed in with</dt>
            <dd>{provider}</dd>
          </div>
          <div>
            <dt>Adopter profile</dt>
            <dd>{adopter.loaded ? `${profileProgress(adopter.profile)}% complete` : "…"}</dd>
          </div>
          <div>
            <dt>Shortlisted pets</dt>
            <dd>{shortlist.shortlist.length}</dd>
          </div>
          <div>
            <dt>Visits</dt>
            <dd>{visits.visits.length}</dd>
          </div>
        </dl>
        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}
        <div className="actions">
          <Link className="button" to="/match">
            Edit my adopter profile
          </Link>
          <Link className="button" to="/visits">
            My visits
          </Link>
          <button className="danger" onClick={handleLogout} disabled={busy}>
            {busy ? "Logging out…" : "Log out"}
          </button>
        </div>
      </section>

      <section className="panel">
        <h2>My shortlist</h2>
        {!shortlist.loaded ? (
          <StatusMessage
            kind={shortlist.status === "failed" ? "error" : "loading"}
            message={shortlist.status === "failed" ? "Could not load your shortlist." : "Loading your shortlist…"}
            action={shortlist.status === "failed" ? { label: "Try again", onClick: shortlist.reload } : undefined}
          />
        ) : shortlist.shortlist.length === 0 ? (
          <p className="meta">
            Nothing here yet. Press “Shortlist” on a pet in the <Link to="/pets">pet list</Link>.
          </p>
        ) : (
          <ul className="plain">
            {shortlist.shortlist.map((pet) => (
              <li key={pet.id} className="row">
                <span>
                  <Link to={`/pets/${pet.id}`}>{pet.name}</Link>
                  <span className="meta"> · {pet.breed} · {pet.shelter}</span>
                </span>
                <button onClick={() => shortlist.toggle({ id: pet.id, name: pet.name })}>Remove</button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
