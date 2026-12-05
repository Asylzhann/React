export const looksLikeEmail = (text) => /^\S+@\S+\.\S+$/.test(text);

// The password rules of the signup form. Each rule has a label and a test.
export const PASSWORD_RULES = [
  { label: "At least 8 characters", test: (password) => password.length >= 8 },
  { label: "At least one number", test: (password) => /\d/.test(password) },
  { label: "At least one special character", test: (password) => /[^A-Za-z0-9\s]/.test(password) },
];

// The first broken rule, or "" when the password is fine.
export const passwordProblem = (password) => {
  const broken = PASSWORD_RULES.find((rule) => !rule.test(password));
  return broken ? `The password needs: ${broken.label.toLowerCase()}.` : "";
};

// Checks the adopter profile form. Returns { values } or { error }.
export function checkProfile(raw) {
  if (!raw.home) return { error: "Choose where you live." };
  if (!raw.activity) return { error: "Choose how active your household is." };
  if (!raw.experience) return { error: "Choose your experience with pets." };
  return {
    values: {
      home: raw.home,
      kids: Boolean(raw.kids),
      otherPets: Boolean(raw.otherPets),
      allergies: Boolean(raw.allergies),
      activity: Number(raw.activity),
      experience: raw.experience,
    },
  };
}
