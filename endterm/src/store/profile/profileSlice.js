import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import * as db from "../../services/userDataService";
import { shouldFetch, errorText } from "../helpers";
import { userLoggedOut } from "../actions";

// The logged-in user's adopter profile. (A guest's profile lives in the browser: see hooks/useProfile.js.)
const initialState = { uid: null, data: null, status: "idle", error: null, requestId: null, loadedAt: null };

export const fetchProfile = createAsyncThunk(
  "profile/fetch",
  async ({ uid }, { rejectWithValue }) => {
    try {
      return await db.loadProfile(uid);
    } catch (err) {
      return rejectWithValue(err.message);
    }
  },
  {
    condition: ({ uid, force }, { getState }) => {
      const profile = getState().profile;
      return shouldFetch(profile.uid === uid ? profile : null, force);
    },
  }
);

export const saveProfile = createAsyncThunk("profile/save", async ({ uid, profile }, { rejectWithValue }) => {
  try {
    return await db.storeProfile(uid, profile);
  } catch (err) {
    return rejectWithValue(err.message);
  }
});

const profileSlice = createSlice({
  name: "profile",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchProfile.pending, (state, action) => {
        if (state.uid !== action.meta.arg.uid) {
          state.uid = action.meta.arg.uid;
          state.data = null;
          state.loadedAt = null;
        }
        state.status = "loading";
        state.error = null;
        state.requestId = action.meta.requestId;
      })
      .addCase(fetchProfile.fulfilled, (state, action) => {
        if (state.requestId !== action.meta.requestId) return;
        Object.assign(state, { status: "succeeded", data: action.payload, loadedAt: Date.now() });
      })
      .addCase(fetchProfile.rejected, (state, action) => {
        if (state.requestId !== action.meta.requestId) return;
        state.status = "failed";
        state.error = errorText(action);
      })
      .addCase(saveProfile.fulfilled, (state, action) => {
        state.data = action.payload;
        state.loadedAt = Date.now();
        state.status = "succeeded";
      })
      .addCase(userLoggedOut, () => initialState);
  },
});

export default profileSlice.reducer;
