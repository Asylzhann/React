import { useState } from "react";
import { ACTIVITY, EXPERIENCE, HOMES } from "../constants";
import { checkProfile } from "../utils/validation";

// The adopter profile form. Every input is controlled.
export default function ProfileForm({ profile, saving, error, onSubmit }) {
  const [values, setValues] = useState(profile);
  const [problem, setProblem] = useState("");

  const set = (field) => (e) => setValues((prev) => ({ ...prev, [field]: e.target.value }));
  const toggle = (field) => (e) => setValues((prev) => ({ ...prev, [field]: e.target.checked }));

  const submit = (e) => {
    e.preventDefault();
    const result = checkProfile(values);
    if (result.error) return setProblem(result.error);
    setProblem("");
    onSubmit(result.values);
  };

  const message = problem || error;

  return (
    <form className="panel profile-form" onSubmit={submit} noValidate>
      <fieldset disabled={saving}>
        <label className="field">
          Where do you live?
          <select value={values.home} onChange={set("home")}>
            <option value="">Choose…</option>
            {HOMES.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
        </label>
        <label className="field">
          How active is your household?
          <select value={values.activity || ""} onChange={set("activity")}>
            <option value="">Choose…</option>
            {ACTIVITY.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
        </label>
        <label className="field">
          Your experience with pets
          <select value={values.experience} onChange={set("experience")}>
            <option value="">Choose…</option>
            {EXPERIENCE.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
        </label>
        <div className="checks">
          <label className="check">
            <input type="checkbox" checked={values.kids} onChange={toggle("kids")} />
            There are young children at home
          </label>
          <label className="check">
            <input type="checkbox" checked={values.otherPets} onChange={toggle("otherPets")} />
            I already have other pets
          </label>
          <label className="check">
            <input type="checkbox" checked={values.allergies} onChange={toggle("allergies")} />
            Someone at home has allergies
          </label>
        </div>
      </fieldset>
      {message && (
        <p className="form-error" role="alert">
          {message}
        </p>
      )}
      <div className="actions">
        <button className="primary" type="submit" disabled={saving}>
          {saving ? "Saving…" : "Save my profile"}
        </button>
      </div>
    </form>
  );
}
