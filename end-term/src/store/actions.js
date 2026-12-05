import { createAction } from "@reduxjs/toolkit";

// Dispatched when the user logs out. The slices with personal data (visits, shortlist, profile) clear themselves.
export const userLoggedOut = createAction("user/loggedOut");
