import { createSelector } from "@reduxjs/toolkit";

export const selectPetList = (state) => state.pets.list;
export const selectPetEntry = (state, id) => state.pets.details[id];
export const selectFacetsEntry = (state) => state.pets.facets;
const selectFacetsData = (state) => state.pets.facets.data;

// The choices of the filter dropdowns. Memoized: the arrays are rebuilt only when the facets change.
export const selectFilterOptions = createSelector([selectFacetsData], (facets) => ({
  species: facets ? facets.species.map((row) => row.label) : [],
  shelters: facets ? facets.shelters.map((row) => row.label).sort() : [],
}));
