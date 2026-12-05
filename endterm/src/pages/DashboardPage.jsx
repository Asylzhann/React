import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import { useFacets } from "../hooks/usePets";
import { useVisits } from "../hooks/useVisits";
import { useShortlist } from "../hooks/useShortlist";
import { useProfile } from "../hooks/useProfile";
import { selectDashboard } from "../store/dashboard/dashboardSelectors";
import { formatDate, todayIso } from "../utils/format";
import StatusMessage from "../components/StatusMessage";
import Breakdown from "../components/Breakdown";

// Buttons that switch which breakdown is shown.
function Tabs({ tabs, value, onChange }) {
  return (
    <div className="tabs" role="group" aria-label="Breakdown by">
      {tabs.map(([key, label]) => (
        <button key={key} className={key === value ? "tab active" : "tab"} aria-pressed={key === value} onClick={() => onChange(key)}>
          {label}
        </button>
      ))}
    </div>
  );
}

const link = (field, value) => `/pets?${new URLSearchParams({ [field]: value })}`;

export default function DashboardPage() {
  const catalogue = useFacets();
  const visits = useVisits();
  const shortlist = useShortlist();
  const profile = useProfile();
  const today = useMemo(todayIso, []);
  const [catalogueTab, setCatalogueTab] = useState("species");
  const [mineTab, setMineTab] = useState("species");
  const mine = useSelector((state) => selectDashboard(state, today));

  if (!catalogue.facets) {
    return catalogue.status === "failed" ? (
      <StatusMessage kind="error" message={`Could not load the data: ${catalogue.error}`} action={{ label: "Try again", onClick: catalogue.reload }} />
    ) : (
      <StatusMessage kind="loading" message="Counting the pets…" />
    );
  }

  const { facets } = catalogue;
  const percent = (count) => `${count} (${Math.round((count / facets.total) * 100)}%)`;
  const catalogueStats = [
    ["Pets waiting", facets.total],
    ["Species", facets.species.length],
    ["Good with kids", percent(facets.goodWithKids)],
    ["Hypoallergenic", percent(facets.hypoallergenic)],
  ];
  const userStats = [
    ["Upcoming visits", mine.upcomingVisits],
    ["Past visits", mine.pastVisits],
    ["On your shortlist", mine.shortlisted],
    ["Pets adopted", mine.adopted],
    ["Adopter profile", mine.hasProfile ? "Done" : "Missing"],
  ];

  const catalogueRows = { species: facets.species, size: facets.sizes, age: facets.ageGroups, gender: facets.genders, shelter: facets.shelters };
  const withLinks = (rows, field) => rows.map((row) => ({ ...row, to: link(field, row.label) }));
  const userLoading = visits.signedIn && (!visits.loaded || !shortlist.loaded || !profile.loaded);

  const visitTotal = Math.max(mine.upcomingVisits + mine.pastVisits, 1);
  const mineBreakdown = {
    species: <Breakdown title="Your visits by species" rows={withLinks(mine.visitsBySpecies, "species")} total={visitTotal} />,
    shelter: <Breakdown title="Your visits by shelter" rows={withLinks(mine.visitsByShelter, "shelter")} total={visitTotal} />,
    outcome: <Breakdown title="Decisions after past visits" rows={mine.outcomes} total={Math.max(mine.pastVisits, 1)} />,
    shortlist: <Breakdown title="Your shortlist by species" rows={withLinks(mine.shortlistBySpecies, "species")} total={Math.max(mine.shortlisted, 1)} />,
  }[mineTab];

  const stat = ([label, value]) => (
    <div className="stat" key={label}>
      <span className="stat-value">{value}</span>
      <span className="stat-label">{label}</span>
    </div>
  );

  return (
    <div className="stack">
      <div className="page-head">
        <div>
          <h1>Dashboard</h1>
          <p className="meta">The shelters and your adoption journey at a glance.</p>
        </div>
      </div>

      <div className="stats">{catalogueStats.map(stat)}</div>
      <Tabs
        tabs={[["species", "Species"], ["size", "Size"], ["age", "Age"], ["gender", "Gender"], ["shelter", "Shelter"]]}
        value={catalogueTab}
        onChange={setCatalogueTab}
      />
      <Breakdown title={`Pets by ${catalogueTab}`} rows={withLinks(catalogueRows[catalogueTab], catalogueTab)} total={facets.total} />

      <h2>Your adoption journey</h2>
      {!visits.signedIn ? (
        <section className="panel">
          <p>
            <Link to="/login" state={{ from: "/dashboard" }}>
              Log in
            </Link>{" "}
            to see your visits, shortlist and profile here.
          </p>
        </section>
      ) : userLoading ? (
        <StatusMessage kind="loading" message="Loading your data…" />
      ) : (
        <>
          <div className="stats">{userStats.map(stat)}</div>
          {mine.nextVisit && (
            <section className="panel">
              <p>
                <strong>Next visit:</strong> <Link to={`/pets/${mine.nextVisit.petId}`}>{mine.nextVisit.petName}</Link>, {formatDate(mine.nextVisit.date)} at {mine.nextVisit.time} ({mine.nextVisit.shelter})
              </p>
            </section>
          )}
          <Tabs
            tabs={[["species", "Visits by species"], ["shelter", "Visits by shelter"], ["outcome", "Decisions"], ["shortlist", "Shortlist by species"]]}
            value={mineTab}
            onChange={setMineTab}
          />
          <div className="grid-3">{mineBreakdown}</div>
        </>
      )}
    </div>
  );
}
