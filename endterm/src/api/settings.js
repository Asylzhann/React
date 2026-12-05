// Settings of the fake pets API: a random delay and a small chance of an error.
// Raise maxDelay or errorChance to test race conditions and error handling.
export const API_CONFIG = {
  minDelay: 300,
  maxDelay: 1500,
  errorChance: 0.03,
};
