import { createSlice, createAsyncThunk, createEntityAdapter } from "@reduxjs/toolkit";
import * as db from "../../services/userDataService";
import { shouldFetch, errorText } from "../helpers";
import { userLoggedOut } from "../actions";
import { recordOutcome } from "../visits/visitsSlice";

// A shortlisted pet is stored under the id of the pet. Newest first.
export const shortlistAdapter = createEntityAdapter({ sortComparer: (a, b) => b.savedAt - a.savedAt });

const initialState = shortlistAdapter.getInitialState({
  uid: null,
  list: { status: "idle", error: null, requestId: null, loadedAt: null },
});

export const fetchShortlist = createAsyncThunk(
  "shortlist/fetch",
  async ({ uid }, { rejectWithValue }) => {
    try {
      return await db.loadShortlist(uid);
    } catch (err) {
      return rejectWithValue(err.message);
    }
  },
  {
    condition: ({ uid, force }, { getState }) => {
      const shortlist = getState().shortlist;
      return shouldFetch(shortlist.uid === uid ? shortlist.list : null, force);
    },
  }
);

export const addToShortlist = createAsyncThunk("shortlist/add", async ({ uid, pet }, { rejectWithValue }) => {
  try {
    return await db.saveToShortlist(uid, pet);
  } catch (err) {
    return rejectWithValue(err.message);
  }
});

export const removeFromShortlist = createAsyncThunk("shortlist/remove", async ({ uid, id, name }, { rejectWithValue }) => {
  try {
    await db.removeFromShortlist(uid, id);
    return { id, name };
  } catch (err) {
    return rejectWithValue(err.message);
  }
});

const shortlistSlice = createSlice({
  name: "shortlist",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchShortlist.pending, (state, action) => {
        if (state.uid !== action.meta.arg.uid) {
          shortlistAdapter.removeAll(state);
          state.uid = action.meta.arg.uid;
          state.list.loadedAt = null;
        }
        state.list.status = "loading";
        state.list.error = null;
        state.list.requestId = action.meta.requestId;
      })
      .addCase(fetchShortlist.fulfilled, (state, action) => {
        if (state.list.requestId !== action.meta.requestId) return;
        shortlistAdapter.setAll(state, action.payload);
        state.list.status = "succeeded";
        state.list.loadedAt = Date.now();
      })
      .addCase(fetchShortlist.rejected, (state, action) => {
        if (state.list.requestId !== action.meta.requestId) return;
        state.list.status = "failed";
        state.list.error = errorText(action);
      })
      .addCase(addToShortlist.fulfilled, (state, action) => {
        shortlistAdapter.upsertOne(state, action.payload);
      })
      .addCase(removeFromShortlist.fulfilled, (state, action) => {
        shortlistAdapter.removeOne(state, action.payload.id);
      })
      .addCase(recordOutcome.fulfilled, (state, action) => {
        if (action.payload.leftShortlist) shortlistAdapter.removeOne(state, action.payload.petId);
      })
      .addCase(userLoggedOut, () => initialState);
  },
});

export default shortlistSlice.reducer;
