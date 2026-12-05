import { getPets, getPet, getFacets } from "../api/petsApi";

// The only file that talks to the pets API. Thunks call these functions.
//
// Pet in a list:    { id, name, species, breed, gender, ageYears, ageGroup, size, energy, shelter,
//                     goodWithKids, hypoallergenic, match? }
// Pet in details:   the same plus { arrivedOn, description, traits[], trained, vaccinated, goodWithPets }
// match:            { score: 0-100, good: [text], concerns: [text] }  (only when the adopter profile is sent)
// List answer:      { data, total, page, limit, totalPages }

export const fetchPets = (query) => getPets(query);
export const fetchPet = (id, query) => getPet(id, query);
export const fetchFacets = () => getFacets();
