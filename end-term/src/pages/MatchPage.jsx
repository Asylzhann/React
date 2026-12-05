import { useState } from "react";
import { Link } from "react-router-dom";
import { useProfile } from "../hooks/useProfile";
import ProfileForm from "../components/ProfileForm";
import StatusMessage from "../components/StatusMessage";

// The adopter profile. Works for guests (saved in this browser) and for logged-in users (saved in their account).
export default function MatchPage() {
  const profile = useProfile();
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");
  const [savedHere, setSavedHere] = useState(false);

  async function save(values) {
    setSaving(true);
    setFormError("");
    setSavedHere(false);
    try {
      await profile.save(values);
      setSavedHere(true);
    } catch (err) {
      setFormError(typeof err === "string" ? err : err.message);
    } finally {
      setSaving(false);
    }
  }

  let content;
  if (!profile.loaded) {
    content =
      profile.status === "failed" ? (
        <StatusMessage kind="error" message={`Could not load your profile: ${profile.error}`} action={{ label: "Try again", onClick: profile.reload }} />
      ) : (
        <StatusMessage kind="loading" message="Loading your profile…" />
      );
  } else {
    content = <ProfileForm profile={profile.profile} saving={saving} error={formError} onSubmit={save} />;
  }

  return (
    <div className="stack">
      <h1>Match me</h1>
      <p className="meta">
        Tell us about your home. The app uses it to score every pet from 0 to 100 and explains each score.{" "}
        {profile.signedIn ? "Your profile is saved in your account." : "You are not logged in, so your profile is saved only in this browser."}
      </p>
      {content}
      {savedHere && (
        <p className="success" role="status">
          Saved. <Link to="/pets?sort=match">See my best matches →</Link>
        </p>
      )}
    </div>
  );
}
