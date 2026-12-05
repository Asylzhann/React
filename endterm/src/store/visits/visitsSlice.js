import { createSlice, createAsyncThunk, createEntityAdapter } from "@reduxjs/toolkit";
import * as db from "../../services/userDataService";
import { shouldFetch, errorText } from "../helpers";
import { userLoggedOut } from "../actions";

// Soonest visit first.
export const visitsAdapter = createEntityAdapter({
  sortComparer: (a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`),
});

const initialState = visitsAdapter.getInitialState({
  uid: null, // whose visits are in the store
  list: { status: "idle", error: null, requestId: null, loadedAt: null },
});

export const fetchVisits = createAsyncThunk(
  "visits/fetch",
  async ({ uid }, { rejectWithValue }) => {
    try {
      return await db.loadVisits(uid);
    } catch (err) {
      return rejectWithValue(err.message);
    }
  },
  {
    condition: ({ uid, force }, { getState }) => {
      const visits = getState().visits;
      return shouldFetch(visits.uid === uid ? visits.list : null, force);
    },
  }
);

export const addVisit = createAsyncThunk("visits/add", async ({ uid, values }, { rejectWithValue }) => {
  try {
    return await db.createVisit(uid, values);
  } catch (err) {
    return rejectWithValue(err.message);
  }
});

export const updateVisit = createAsyncThunk("visits/update", async ({ uid, id, changes }, { rejectWithValue }) => {
  try {
    return await db.changeVisit(uid, id, changes);
  } catch (err) {
    return rejectWithValue(err.message);
  }
});

// Records what happened after a visit. "adopted" and "not-fit" also remove the pet from the shortlist (see shortlistSlice).
export const recordOutcome = createAsyncThunk("visits/outcome", async ({ uid, visit, values }, { rejectWithValue }) => {
  const changes = { ...values, decidedAt: Date.now() };
  const leftShortlist = values.outcome !== "thinking";
  try {
    await db.decideVisit(uid, visit.id, changes, visit.petId, leftShortlist);
    return { id: visit.id, changes, petId: visit.petId, petName: visit.petName, outcome: values.outcome, leftShortlist };
  } catch (err) {
    return rejectWithValue(err.message);
  }
});

export const cancelVisit = createAsyncThunk("visits/cancel", async ({ uid, id, petName }, { rejectWithValue }) => {
  try {
    await db.removeVisit(uid, id);
    return { id, petName };
  } catch (err) {
    return rejectWithValue(err.message);
  }
});

const visitsSlice = createSlice({
  name: "visits",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchVisits.pending, (state, action) => {
        if (state.uid !== action.meta.arg.uid) {
          visitsAdapter.removeAll(state);
          state.uid = action.meta.arg.uid;
          state.list.loadedAt = null;
        }
        state.list.status = "loading";
        state.list.error = null;
        state.list.requestId = action.meta.requestId;
      })
      .addCase(fetchVisits.fulfilled, (state, action) => {
        if (state.list.requestId !== action.meta.requestId) return;
        visitsAdapter.setAll(state, action.payload);
        state.list.status = "succeeded";
        state.list.loadedAt = Date.now();
      })
      .addCase(fetchVisits.rejected, (state, action) => {
        if (state.list.requestId !== action.meta.requestId) return;
        state.list.status = "failed";
        state.list.error = errorText(action);
      })
      .addCase(addVisit.fulfilled, (state, action) => {
        visitsAdapter.addOne(state, action.payload);
      })
      .addCase(updateVisit.fulfilled, (state, action) => {
        visitsAdapter.updateOne(state, { id: action.payload.id, changes: action.payload.changes });
      })
      .addCase(recordOutcome.fulfilled, (state, action) => {
        visitsAdapter.updateOne(state, { id: action.payload.id, changes: action.payload.changes });
      })
      .addCase(cancelVisit.fulfilled, (state, action) => {
        visitsAdapter.removeOne(state, action.payload.id);
      })
      .addCase(userLoggedOut, () => initialState);
  },
});

export default visitsSlice.reducer;
