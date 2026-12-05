import { configureStore } from "@reduxjs/toolkit";
import petsReducer from "./pets/petsSlice";
import visitsReducer from "./visits/visitsSlice";
import shortlistReducer from "./shortlist/shortlistSlice";
import profileReducer from "./profile/profileSlice";
import noticesReducer from "./notices/noticesSlice";

export const store = configureStore({
  reducer: {
    pets: petsReducer,
    visits: visitsReducer,
    shortlist: shortlistReducer,
    profile: profileReducer,
    notices: noticesReducer,
  },
});
