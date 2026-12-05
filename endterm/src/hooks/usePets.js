import { useEffect, useCallback } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchPets, fetchPetById, fetchFacets } from "../store/pets/petsSlice";
import { selectPetList, selectPetEntry, selectFacetsEntry, selectFilterOptions } from "../store/pets/petsSelectors";
import { useRefreshOnReconnect } from "./useRefreshOnReconnect";

// The list of pets for one query string. Loads again when the query changes.
// While the new answer is coming, `items` still holds the previous results (status is "loading").
export function usePets(query) {
  const dispatch = useDispatch();
  const list = useSelector(selectPetList);

  useEffect(() => {
    dispatch(fetchPets({ query }));
  }, [dispatch, query]);

  const reload = useCallback(() => dispatch(fetchPets({ query, force: true })), [dispatch, query]);
  useRefreshOnReconnect(list.status === "failed", reload);

  return { ...list, loaded: list.loadedAt !== null, reload };
}

// One pet with all its details. `profileQuery` (the adopter profile) adds the match.
export function usePet(id, profileQuery) {
  const dispatch = useDispatch();
  const entry = useSelector((state) => selectPetEntry(state, id));

  useEffect(() => {
    dispatch(fetchPetById({ id, query: profileQuery }));
  }, [dispatch, id, profileQuery]);

  const reload = useCallback(() => dispatch(fetchPetById({ id, query: profileQuery, force: true })), [dispatch, id, profileQuery]);
  useRefreshOnReconnect(entry?.status === "failed", reload);

  return { pet: entry?.data, status: entry?.status ?? "idle", error: entry?.error ?? null, reload };
}

// The values of the filter dropdowns and the numbers behind the dashboard breakdowns.
export function useFacets() {
  const dispatch = useDispatch();
  const entry = useSelector(selectFacetsEntry);
  const options = useSelector(selectFilterOptions);

  useEffect(() => {
    dispatch(fetchFacets());
  }, [dispatch]);

  const reload = useCallback(() => dispatch(fetchFacets({ force: true })), [dispatch]);
  useRefreshOnReconnect(entry.status === "failed", reload);

  return { facets: entry.data, options, status: entry.status, error: entry.error, reload };
}
