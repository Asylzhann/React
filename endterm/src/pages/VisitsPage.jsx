import { useState, useMemo } from "react";
import { Link } from "react-router-dom";
import { useVisits } from "../hooks/useVisits";
import { selectVisitGroups } from "../store/visits/visitsSelectors";
import { useSelector } from "react-redux";
import { formatDate, todayIso } from "../utils/format";
import StatusMessage from "../components/StatusMessage";
import VisitForm from "../components/VisitForm";
import OutcomeForm from "../components/OutcomeForm";
import { OUTCOME_LABEL } from "../constants";

// The secondary entity manager: the user's visit bookings (list, reschedule, cancel). New visits are booked on a pet's page.
export default function VisitsPage() {
  const visits = useVisits();
  const today = useMemo(todayIso, []);
  const groups = useSelector((state) => selectVisitGroups(state, today));
  const [editingId, setEditingId] = useState(null);
  const [decidingId, setDecidingId] = useState(null);
  const [confirmingId, setConfirmingId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");

  function openForm(id) {
    setFormError("");
    setConfirmingId(null);
    setEditingId(id);
  }

  async function save(values) {
    setSaving(true);
    setFormError("");
    try {
      await visits.update(editingId, values);
      setEditingId(null);
    } catch (err) {
      setFormError(typeof err === "string" ? err : err.message);
    } finally {
      setSaving(false);
    }
  }

  async function saveOutcome(visit, values) {
    setSaving(true);
    setFormError("");
    try {
      await visits.decide(visit, values);
      setDecidingId(null);
    } catch (err) {
      setFormError(typeof err === "string" ? err : err.message);
    } finally {
      setSaving(false);
    }
  }

  let content;
  if (!visits.loaded) {
    content =
      visits.status === "failed" ? (
        <StatusMessage kind="error" message={`Could not load your visits: ${visits.error}`} action={{ label: "Try again", onClick: visits.reload }} />
      ) : (
        <StatusMessage kind="loading" message="Loading your visits…" />
      );
  } else if (visits.visits.length === 0) {
    content = (
      <StatusMessage
        kind="empty"
        message="You have no visits yet. Open a pet and book a time to meet them."
        action={undefined}
      />
    );
  } else {
    content = (
      <>
        <h2>Upcoming</h2>
        {groups.upcoming.length === 0 && <p className="meta">Nothing booked.</p>}
        <ul className="plain visit-list">
          {groups.upcoming.map((visit) =>
            editingId === visit.id ? (
              <li key={visit.id}>
                <VisitForm title={`Reschedule ${visit.petName}`} visit={visit} visits={visits.visits} today={today} saving={saving} error={formError} onSubmit={save} onCancel={() => setEditingId(null)} />
              </li>
            ) : (
              <li key={visit.id} className="panel visit-row">
                <div>
                  <strong>
                    <Link to={`/pets/${visit.petId}`}>{visit.petName}</Link>
                  </strong>
                  <p className="meta">
                    {formatDate(visit.date)} at {visit.time} · {visit.shelter}
                    {visit.note ? ` · ${visit.note}` : ""}
                  </p>
                </div>
                <div className="actions">
                  <button onClick={() => openForm(visit.id)}>Reschedule</button>
                  {confirmingId === visit.id ? (
                    <>
                      <button className="danger" onClick={() => visits.cancel(visit)}>
                        Confirm cancel
                      </button>
                      <button onClick={() => setConfirmingId(null)}>Keep</button>
                    </>
                  ) : (
                    <button className="danger" onClick={() => setConfirmingId(visit.id)}>
                      Cancel visit
                    </button>
                  )}
                </div>
              </li>
            )
          )}
        </ul>
        {groups.past.length > 0 && (
          <>
            <h2>Past</h2>
            <ul className="plain">
              {groups.past.map((visit) =>
                decidingId === visit.id ? (
                  <li key={visit.id}>
                    <OutcomeForm visit={visit} today={today} saving={saving} error={formError} onSubmit={(values) => saveOutcome(visit, values)} onCancel={() => setDecidingId(null)} />
                  </li>
                ) : (
                  <li key={visit.id} className="row">
                    <span>
                      <Link to={`/pets/${visit.petId}`}>{visit.petName}</Link>
                      <span className="meta">
                        {" "}· {formatDate(visit.date)} at {visit.time}
                        {visit.outcomeNote ? ` · ${visit.outcomeNote}` : ""}
                      </span>{" "}
                      <span className={visit.outcome === "adopted" ? "badge easy" : "badge"}>{OUTCOME_LABEL[visit.outcome] ?? "No decision yet"}</span>
                    </span>
                    <span className="actions">
                      {visit.outcome !== "adopted" && (
                        <button
                          onClick={() => {
                            setFormError("");
                            setDecidingId(visit.id);
                          }}
                        >
                          {visit.outcome ? "Change decision" : "Record decision"}
                        </button>
                      )}
                      <button onClick={() => visits.cancel(visit)}>Delete</button>
                    </span>
                  </li>
                )
              )}
            </ul>
          </>
        )}
      </>
    );
  }

  return (
    <div className="stack">
      <div className="page-head">
        <div>
          <h1>My visits</h1>
          <p className="meta">You can have up to 3 upcoming visits. Shelters are open Tuesday to Sunday, 10:00–16:00.</p>
        </div>
        <Link className="button primary" to="/pets">
          Find a pet
        </Link>
      </div>
      {content}
    </div>
  );
}
