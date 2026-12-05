import { useState } from "react";
import { OUTCOMES } from "../constants";
import { checkOutcome } from "../utils/visits";

// After a visit: what did the adopter decide? Rules are in utils/visits.js (checkOutcome).
export default function OutcomeForm({ visit, today, saving, error, onSubmit, onCancel }) {
  const [values, setValues] = useState({ outcome: visit.outcome ?? "", reason: visit.outcomeNote ?? "" });
  const [problem, setProblem] = useState("");
  const set = (field) => (e) => setValues((prev) => ({ ...prev, [field]: e.target.value }));

  const submit = (e) => {
    e.preventDefault();
    const result = checkOutcome(values, visit, today);
    if (result.error) return setProblem(result.error);
    setProblem("");
    onSubmit(result.values);
  };

  const message = problem || error;
  return (
    <form className="panel visit-form" onSubmit={submit} noValidate>
      <h2>How did the visit with {visit.petName} go?</h2>
      <fieldset disabled={saving}>
        <label className="field">
          Decision
          <select value={values.outcome} onChange={set("outcome")}>
            <option value="">Choose…</option>
            {OUTCOMES.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </label>
        <label className="field wide">
          Reason or note (required for “Not a good fit”)
          <input value={values.reason} onChange={set("reason")} maxLength={200} />
        </label>
      </fieldset>
      {message && (
        <p className="form-error" role="alert">
          {message}
        </p>
      )}
      <div className="actions">
        <button className="primary" type="submit" disabled={saving}>
          {saving ? "Saving…" : "Save decision"}
        </button>
        <button type="button" onClick={onCancel} disabled={saving}>
          Cancel
        </button>
      </div>
    </form>
  );
}
