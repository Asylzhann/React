import { AGE_GROUPS, GENDERS, PAGE_SIZES, SIZES, SORTS } from "../constants";
import { profileToQuery } from "./matching";

const positive = (text) => {
  const number = Number.parseInt(text, 10);
  return number > 0 ? number : 1;
};

// Reads the address bar (?q=&species=&page=...) into one object. Wrong values are replaced by defaults.
export function readFilters(params, defaultLimit) {
  const limit = Number.parseInt(params.get("limit"), 10);
  return {
    search: params.get("q") ?? "",
    species: params.get("species") ?? "",
    size: SIZES.includes(params.get("size")) ? params.get("size") : "",
    age: AGE_GROUPS.includes(params.get("age")) ? params.get("age") : "",
    gender: GENDERS.includes(params.get("gender")) ? params.get("gender") : "",
    shelter: params.get("shelter") ?? "",
    kids: params.get("kids") === "1",
    hypo: params.get("hypo") === "1",
    sort: SORTS.some((s) => s.value === params.get("sort")) ? params.get("sort") : "name",
    page: positive(params.get("page")),
    limit: PAGE_SIZES.includes(limit) ? limit : defaultLimit,
  };
}

// Turns the filters (and the adopter profile) into the query string the API understands.
export function buildQuery(filters, profile) {
  const query = new URLSearchParams();
  const add = (key, value) => value && query.set(key, value);
  add("search", filters.search);
  add("species", filters.species);
  add("size", filters.size);
  add("ageGroup", filters.age);
  add("gender", filters.gender);
  add("shelter", filters.shelter);
  add("goodWithKids", filters.kids ? "1" : "");
  add("hypoallergenic", filters.hypo ? "1" : "");
  add("sort", filters.sort);
  query.set("page", String(filters.page));
  query.set("limit", String(filters.limit));
  Object.entries(profileToQuery(profile)).forEach(([key, value]) => add(key, value));
  return query.toString();
}

// Only the profile part of the query (for the details page)
export const buildProfileQuery = (profile) => new URLSearchParams(profileToQuery(profile)).toString();
