// The adopter profile and the compatibility score. Pure functions with no side effects.
//
// Profile: { home: "apartment" | "house", kids: boolean, otherPets: boolean, allergies: boolean,
//            activity: 1-5, experience: "first" | "some" | "expert" }

export const EMPTY_PROFILE = { home: "", kids: false, otherPets: false, allergies: false, activity: 0, experience: "" };

// A profile can be used for matching once the three choices without a default are filled in.
export const isProfileFilled = (profile) => Boolean(profile && profile.home && profile.activity && profile.experience);

// How complete the profile is, 0-100 (for the dashboard)
export const profileProgress = (profile) => {
  if (!profile) return 0;
  const answered = [Boolean(profile.home), Boolean(profile.activity), Boolean(profile.experience)].filter(Boolean).length;
  return Math.round((answered / 3) * 100);
};

// The profile as query parameters for the API (the API calculates the match for every pet)
export function profileToQuery(profile) {
  if (!isProfileFilled(profile)) return {};
  return {
    me_home: profile.home,
    me_kids: profile.kids ? "1" : "",
    me_pets: profile.otherPets ? "1" : "",
    me_allergies: profile.allergies ? "1" : "",
    me_activity: String(profile.activity),
    me_experience: profile.experience,
  };
}

// The same, read back from the query parameters (used by the API)
export function profileFromParams(params) {
  const profile = {
    home: params.get("me_home") || "",
    kids: params.get("me_kids") === "1",
    otherPets: params.get("me_pets") === "1",
    allergies: params.get("me_allergies") === "1",
    activity: Number.parseInt(params.get("me_activity"), 10) || 0,
    experience: params.get("me_experience") || "",
  };
  return isProfileFilled(profile) ? profile : null;
}

// Scores one pet for one profile: 0-100 with the reasons.
export function matchPet(pet, profile) {
  let score = 100;
  const good = [];
  const concerns = [];

  if (profile.kids) {
    if (pet.goodWithKids) good.push("Good with children");
    else {
      score -= 30;
      concerns.push("Not recommended for homes with children");
    }
  }
  if (profile.otherPets) {
    if (pet.goodWithPets) good.push("Gets along with other pets");
    else {
      score -= 20;
      concerns.push("Prefers to be the only pet");
    }
  }
  if (profile.allergies) {
    if (pet.hypoallergenic) good.push("Hypoallergenic");
    else {
      score -= 25;
      concerns.push("Not hypoallergenic");
    }
  }
  if (profile.home === "apartment") {
    if (pet.size === "Large") {
      score -= 15;
      concerns.push("A large animal in an apartment");
    } else if (pet.size === "Medium") score -= 5;
    else good.push("Small enough for an apartment");
  }

  const gap = Math.abs(pet.energy - profile.activity);
  score -= gap * 8;
  if (gap <= 1) good.push("Energy level fits your lifestyle");
  else if (gap >= 3) concerns.push(pet.energy > profile.activity ? "Needs much more exercise than you plan" : "Much calmer than the lifestyle you described");

  if (profile.experience === "first" && !pet.trained) {
    score -= 10;
    concerns.push("Not trained yet, which is harder for a first pet");
  } else if (pet.trained) good.push("Already house-trained");

  return { score: Math.max(0, Math.min(100, Math.round(score))), good, concerns };
}

export const matchLabel = (score) => (score >= 80 ? "Great match" : score >= 60 ? "Good match" : score >= 40 ? "Possible match" : "Poor match");
