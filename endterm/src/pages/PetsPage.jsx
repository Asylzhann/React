import { useMemo, useCallback } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { usePets, useFacets } from "../hooks/usePets";
import { useShortlist } from "../hooks/useShortlist";
import { useProfile } from "../hooks/useProfile";
import { usePersistedState } from "../hooks/usePersistedState";
import { readFilters, buildQuery } from "../utils/query";
import { DEFAULT_PAGE_SIZE } from "../constants";
import FilterBar from "../components/FilterBar";
import PetCard from "../components/PetCard";
import Pagination from "../components/Pagination";
import StatusMessage from "../components/StatusMessage";

export default function PetsPage() {
  const [params, setParams] = useSearchParams();
  const [pageSize, setPageSize] = usePersistedState("pageSize", DEFAULT_PAGE_SIZE); // a guest preference
  const { profile, filled } = useProfile();

  // The address bar is the only copy of the search settings. The profile adds the match to every pet.
  const filters = useMemo(() => readFilters(params, pageSize), [params, pageSize]);
  const query = useMemo(() => buildQuery(filters, profile), [filters, profile]);

  const pets = usePets(query);
  const { options } = useFacets();
  const shortlist = useShortlist();

  // Changes some filters. A filter change goes back to page 1; a page change keeps its page.
  const update = useCallback(
    (changes) => {
      const next = new URLSearchParams(params);
      Object.entries(changes).forEach(([key, value]) => (value ? next.set(key, String(value)) : next.delete(key)));
      if (!("page" in changes)) next.delete("page");
      if (changes.limit) setPageSize(Number(changes.limit));
      setParams(next);
    },
    [params, setParams, setPageSize]
  );

  const loading = pets.status === "loading";
  let content;
  if (!pets.loaded) {
    content =
      pets.status === "failed" ? (
        <StatusMessage kind="error" message={`Could not load pets: ${pets.error}`} action={{ label: "Try again", onClick: pets.reload }} />
      ) : (
        <StatusMessage kind="loading" message="Loading pets…" />
      );
  } else if (pets.items.length === 0) {
    content = <StatusMessage kind="empty" message="No pets match these filters." action={{ label: "Clear filters", onClick: () => setParams({}) }} />;
  } else {
    content = (
      <>
        {pets.status === "failed" && (
          <StatusMessage kind="error" message={`Could not update the list: ${pets.error}`} action={{ label: "Try again", onClick: pets.reload }} />
        )}
        <div className={loading ? "cards dim" : "cards"} aria-busy={loading}>
          {pets.items.map((pet) => (
            <PetCard key={pet.id} pet={pet} saved={shortlist.isSaved(pet.id)} onToggleShortlist={shortlist.signedIn ? shortlist.toggle : undefined} />
          ))}
        </div>
        <Pagination page={pets.page} totalPages={pets.totalPages} onChange={(page) => update({ page })} />
      </>
    );
  }

  return (
    <div className="stack">
      <div className="page-head">
        <div>
          <h1>Find a pet</h1>
          <p className="meta" aria-live="polite">
            {pets.loaded ? `${pets.total} pets found` : "Searching…"}
            {loading && pets.loaded ? " · updating…" : ""}
          </p>
        </div>
      </div>
      {!filled && (
        <section className="panel hint">
          <p>
            <Link to="/match">Describe your home and lifestyle</Link> to see how well each pet matches you and to sort by “Best match for me”.
          </p>
        </section>
      )}
      <FilterBar filters={filters} options={options} onChange={update} onReset={() => setParams({})} onReload={pets.reload} />
      {content}
    </div>
  );
}
