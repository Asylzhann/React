import { useState } from "react";
import { VISIT_TIMES } from "../constants";
import { checkVisit, freeTimes } from "../utils/visits";

// Form for booking a visit or rescheduling one. `visits` are all the user's visits (for the rules).
export default function VisitForm({ title, visit, petId, visits, today, saving, error, onSubmit, onCancel }) {
  const [values, setValues] = useState({ date: visit?.date ?? "", time: visit?.time ?? "", note: visit?.note ?? "" });
  const [problem, setProblem] = useState("");

  const set = (field) => (e) => setValues((prev) => ({ ...prev, [field]: e.target.value }));
  const free = values.date ? freeTimes(values.date, visits, visit?.id) : VISIT_TIMES;

  const submit = (e) => {
    e.preventDefault();
    const result = checkVisit({ ...values, petId: visit?.petId ?? petId }, visits, today, visit?.id ?? null);
    if (result.error) return setProblem(result.error);
    setProblem("");
    onSubmit(result.values);
  };

  const message = problem || error;

  return (
    <form className="panel visit-form" onSubmit={submit} noValidate>
      <h2>{title}</h2>
      <fieldset disabled={saving}>
        <label className="field">
          Date (shelters are closed on Mondays)
          <input type="date" value={values.date} min={today} onChange={set("date")} />
        </label>
        <label className="field">
          Time
          <select value={values.time} onChange={set("time")}>
            <option value="">Choose a time</option>
            {free.map((time) => (
              <option key={time}>{time}</option>
            ))}
          </select>
        </label>
        <label className="field wide">
          Note (optional)
          <input value={values.note} onChange={set("note")} maxLength={200} placeholder="Anything the shelter should know" />
        </label>
      </fieldset>
      {message && (
        <p className="form-error" role="alert">
          {message}
        </p>
      )}
      <div className="actions">
        <button className="primary" type="submit" disabled={saving}>
          {saving ? "Saving…" : visit ? "Save changes" : "Book the visit"}
        </button>
        {onCancel && (
          <button type="button" onClick={onCancel} disabled={saving}>
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}
