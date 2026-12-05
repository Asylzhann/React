export const PAGE_SIZES = [6, 12, 24];
export const DEFAULT_PAGE_SIZE = 12;

export const SPECIES_EMOJI = { Dog: "🐶", Cat: "🐱", Rabbit: "🐰", "Guinea Pig": "🐹" };

export const AGE_GROUPS = ["Baby", "Young", "Adult", "Senior"];
export const SIZES = ["Small", "Medium", "Large"];
export const GENDERS = ["Female", "Male"];

export const SORTS = [
  { value: "name", label: "Name A–Z" },
  { value: "name-desc", label: "Name Z–A" },
  { value: "age", label: "Youngest first" },
  { value: "age-desc", label: "Oldest first" },
  { value: "newest", label: "Newest arrivals" },
  { value: "match", label: "Best match for me" },
];

export const HOMES = [
  { value: "apartment", label: "Apartment" },
  { value: "house", label: "House" },
];
export const EXPERIENCE = [
  { value: "first", label: "First pet" },
  { value: "some", label: "Some experience" },
  { value: "expert", label: "Very experienced" },
];
export const ACTIVITY = [
  { value: 1, label: "1 · Very relaxed" },
  { value: 2, label: "2 · Relaxed" },
  { value: 3, label: "3 · Moderate" },
  { value: 4, label: "4 · Active" },
  { value: 5, label: "5 · Very active" },
];

// Visit booking rules. The shelters are closed on Mondays.
export const VISIT_TIMES = ["10:00", "11:00", "12:00", "14:00", "15:00", "16:00"];
export const CLOSED_WEEKDAY = 1;
export const MAX_UPCOMING_VISITS = 3;
export const BOOKING_WINDOW_DAYS = 30;

// What the adopter decided after a visit. "adopted" and "not-fit" also remove the pet from the shortlist.
export const OUTCOMES = [
  { value: "thinking", label: "Still thinking" },
  { value: "adopted", label: "I adopted this pet" },
  { value: "not-fit", label: "Not a good fit" },
];
export const OUTCOME_LABEL = Object.fromEntries(OUTCOMES.map((o) => [o.value, o.label]));
