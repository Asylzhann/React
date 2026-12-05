import { API_CONFIG } from "./settings.js";
import { matchPet, profileFromParams } from "../utils/matching.js";

// The fake API. It works like a real server: every function returns a Promise, answers after a random delay,
// sometimes fails on purpose, and does the searching, filtering, sorting and paging itself.
// The data is the shelter's pets saved in public/pets.json (see scripts/generate-pets.mjs).

let catalogue = null;

function loadCatalogue() {
  if (!catalogue) {
    catalogue = fetch(`${import.meta.env.BASE_URL}pets.json`)
      .then((response) => {
        if (!response.ok) throw new Error("The pet data file was not found. Run npm run seed.");
        return response.json();
      })
      .catch((error) => {
        catalogue = null;
        throw new Error(error instanceof TypeError ? "The pet data could not be loaded. Check your connection." : error.message);
      });
  }
  return catalogue;
}

function fakeRequest(operation) {
  const { minDelay, maxDelay, errorChance } = API_CONFIG;
  const delay = Math.floor(Math.random() * (maxDelay - minDelay + 1)) + minDelay;
  return new Promise((resolve, reject) => {
    setTimeout(async () => {
      if (Math.random() < errorChance) return reject(new Error("Simulated server Error"));
      try {
        resolve(await operation());
      } catch (error) {
        reject(error);
      }
    }, delay);
  });
}

// What the list sends for each pet (the details endpoint sends everything)
const summary = ({ id, name, species, breed, gender, ageYears, ageGroup, size, energy, shelter, goodWithKids, hypoallergenic }) => ({
  id,
  name,
  species,
  breed,
  gender,
  ageYears,
  ageGroup,
  size,
  energy,
  shelter,
  goodWithKids,
  hypoallergenic,
});

const DEFAULT_LIMIT = 12;
const MAX_LIMIT = 50;

// GET /pets?search=&species=&size=&ageGroup=&gender=&shelter=&goodWithKids=1&hypoallergenic=1&sort=&page=&limit=
// Adding the adopter profile (me_home, me_kids, me_pets, me_allergies, me_activity, me_experience)
// adds a `match` to every pet and allows sort=match.
export function getPets(query = "") {
  return fakeRequest(async () => {
    const params = new URLSearchParams(query);
    const search = (params.get("search") || "").trim().toLowerCase();
    const species = params.get("species");
    const size = params.get("size");
    const ageGroup = params.get("ageGroup");
    const gender = params.get("gender");
    const shelter = params.get("shelter");
    const onlyKids = params.get("goodWithKids") === "1";
    const onlyHypo = params.get("hypoallergenic") === "1";
    const sort = params.get("sort") || "name";
    const profile = profileFromParams(params);
    const requestedLimit = Number.parseInt(params.get("limit"), 10);
    const limit = requestedLimit > 0 ? Math.min(requestedLimit, MAX_LIMIT) : DEFAULT_LIMIT;

    let items = await loadCatalogue();

    items = items.filter(
      (pet) =>
        (!search || `${pet.name} ${pet.breed} ${pet.species} ${pet.description}`.toLowerCase().includes(search)) &&
        (!species || pet.species === species) &&
        (!size || pet.size === size) &&
        (!ageGroup || pet.ageGroup === ageGroup) &&
        (!gender || pet.gender === gender) &&
        (!shelter || pet.shelter === shelter) &&
        (!onlyKids || pet.goodWithKids) &&
        (!onlyHypo || pet.hypoallergenic)
    );

    let rows = items.map((pet) => ({ pet, match: profile ? matchPet(pet, profile) : null }));

    const byName = (a, b) => a.pet.name.localeCompare(b.pet.name) || Number(a.pet.id) - Number(b.pet.id);
    rows.sort((a, b) => {
      if (sort === "name-desc") return byName(b, a);
      if (sort === "age") return a.pet.ageYears - b.pet.ageYears || byName(a, b);
      if (sort === "age-desc") return b.pet.ageYears - a.pet.ageYears || byName(a, b);
      if (sort === "newest") return b.pet.arrivedOn.localeCompare(a.pet.arrivedOn) || byName(a, b);
      if (sort === "match" && profile) return b.match.score - a.match.score || byName(a, b);
      return byName(a, b);
    });

    const total = rows.length;
    const totalPages = Math.max(1, Math.ceil(total / limit));
    const page = Math.min(Math.max(Number.parseInt(params.get("page"), 10) || 1, 1), totalPages);
    const data = rows.slice((page - 1) * limit, page * limit).map(({ pet, match }) => (match ? { ...summary(pet), match } : summary(pet)));
    return { data, total, page, limit, totalPages };
  });
}

// GET /pets/:id?me_...  (the full pet, with the match when a profile is given)
export function getPet(id, query = "") {
  return fakeRequest(async () => {
    if (!/^\d+$/.test(String(id))) throw new Error("Item not found");
    const pet = (await loadCatalogue()).find((item) => item.id === String(id));
    if (!pet) throw new Error("Item not found");
    const profile = profileFromParams(new URLSearchParams(query));
    return profile ? { ...pet, match: matchPet(pet, profile) } : pet;
  });
}

const countBy = (items, pick) => {
  const counts = new Map();
  items.forEach((item) => counts.set(pick(item), (counts.get(pick(item)) || 0) + 1));
  return [...counts].map(([label, count]) => ({ label, count })).sort((a, b) => b.count - a.count || a.label.localeCompare(b.label));
};

// GET /pets/facets  (the values of every filter, with how many pets have each)
export function getFacets() {
  return fakeRequest(async () => {
    const items = await loadCatalogue();
    return {
      total: items.length,
      species: countBy(items, (pet) => pet.species),
      sizes: countBy(items, (pet) => pet.size),
      ageGroups: countBy(items, (pet) => pet.ageGroup),
      genders: countBy(items, (pet) => pet.gender),
      shelters: countBy(items, (pet) => pet.shelter),
      goodWithKids: items.filter((pet) => pet.goodWithKids).length,
      hypoallergenic: items.filter((pet) => pet.hypoallergenic).length,
    };
  });
}
