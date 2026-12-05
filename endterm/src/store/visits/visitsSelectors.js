import { createSelector } from "@reduxjs/toolkit";
import { visitsAdapter } from "./visitsSlice";

const adapter = visitsAdapter.getSelectors((state) => state.visits);

export const selectVisits = adapter.selectAll;
export const selectVisitsStatus = (state) => state.visits.list.status;
export const selectVisitsError = (state) => state.visits.list.error;
export const selectVisitsLoaded = (state) => state.visits.list.loadedAt !== null;

// Visits split into upcoming and past, for a given day. Memoized: recalculated only when the visits or the day change.
export const selectVisitGroups = createSelector([selectVisits, (_state, today) => today], (visits, today) => ({
  upcoming: visits.filter((visit) => visit.date >= today),
  past: visits.filter((visit) => visit.date < today).reverse(),
}));
