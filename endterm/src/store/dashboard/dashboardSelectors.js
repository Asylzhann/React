import { createSelector } from "@reduxjs/toolkit";
import { shortlistAdapter } from "../shortlist/shortlistSlice";
import { OUTCOME_LABEL } from "../../constants";
import { selectVisits } from "../visits/visitsSelectors";

export const selectShortlist = shortlistAdapter.getSelectors((state) => state.shortlist).selectAll;
const selectProfileData = (state) => state.profile.data;

const countRows = (items, pick) => {
  const counts = new Map();
  items.forEach((item) => counts.set(pick(item), (counts.get(pick(item)) || 0) + 1));
  return [...counts].map(([label, count]) => ({ label, count })).sort((a, b) => b.count - a.count || a.label.localeCompare(b.label));
};

// The numbers of the dashboard that come from the user's own data. `today` is "2026-08-12".
// Memoized: recalculated only when the visits, the shortlist, the profile or the day change.
export const selectDashboard = createSelector(
  [selectVisits, selectShortlist, selectProfileData, (_state, today) => today],
  (visits, shortlist, profile, today) => {
    const upcoming = visits.filter((visit) => visit.date >= today);
    const past = visits.filter((visit) => visit.date < today);
    return {
      upcomingVisits: upcoming.length,
      pastVisits: past.length,
      nextVisit: upcoming[0] ?? null,
      shortlisted: shortlist.length,
      adopted: visits.filter((visit) => visit.outcome === "adopted").length,
      hasProfile: Boolean(profile && profile.home),
      visitsBySpecies: countRows(visits, (visit) => visit.species || "Unknown"),
      outcomes: countRows(past, (visit) => OUTCOME_LABEL[visit.outcome] ?? "Undecided"),
      visitsByShelter: countRows(visits, (visit) => visit.shelter || "Unknown"),
      shortlistBySpecies: countRows(shortlist, (pet) => pet.species || "Unknown"),
    };
  }
);
