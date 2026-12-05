import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import * as api from "../../services/petService";
import { shouldFetch, errorText } from "../helpers";

const initialState = {
  list: { status: "idle", error: null, requestId: null, loadedAt: null, query: null, items: [], total: 0, page: 1, totalPages: 1 },
  details: {},
  facets: { status: "idle", error: null, requestId: null, loadedAt: null, data: null },
};

// The list is requested again when the query changes; the same query is skipped while it is loading or fresh.
export const fetchPets = createAsyncThunk(
  "pets/fetchList",
  async ({ query }, { rejectWithValue }) => {
    try {
      return await api.fetchPets(query);
    } catch (err) {
      return rejectWithValue(err.message);
    }
  },
  {
    condition: ({ query, force }, { getState }) => {
      const list = getState().pets.list;
      return list.query !== query || shouldFetch(list, force);
    },
  }
);

// `query` is the adopter profile as a query string: the details then include the match.
export const fetchPetById = createAsyncThunk(
  "pets/fetchOne",
  async ({ id, query }, { rejectWithValue }) => {
    try {
      return await api.fetchPet(id, query);
    } catch (err) {
      return rejectWithValue(err.message);
    }
  },
  {
    condition: ({ id, query, force }, { getState }) => {
      const entry = getState().pets.details[id];
      return entry?.query !== query || shouldFetch(entry, force);
    },
  }
);

export const fetchFacets = createAsyncThunk(
  "pets/fetchFacets",
  async (_arg, { rejectWithValue }) => {
    try {
      return await api.fetchFacets();
    } catch (err) {
      return rejectWithValue(err.message);
    }
  },
  { condition: (arg, { getState }) => shouldFetch(getState().pets.facets, arg?.force) }
);

const petsSlice = createSlice({
  name: "pets",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchPets.pending, (state, action) => {
        state.list.status = "loading";
        state.list.error = null;
        state.list.requestId = action.meta.requestId;
        state.list.query = action.meta.arg.query;
      })
      .addCase(fetchPets.fulfilled, (state, action) => {
        if (state.list.requestId !== action.meta.requestId) return; // an answer to an older search
        const { data, total, page, totalPages } = action.payload;
        Object.assign(state.list, { status: "succeeded", items: data, total, page, totalPages, loadedAt: Date.now() });
      })
      .addCase(fetchPets.rejected, (state, action) => {
        if (state.list.requestId !== action.meta.requestId) return;
        state.list.status = "failed";
        state.list.error = errorText(action);
      })

      .addCase(fetchPetById.pending, (state, action) => {
        const { id, query } = action.meta.arg;
        state.details[id] = { ...state.details[id], status: "loading", error: null, requestId: action.meta.requestId, query };
      })
      .addCase(fetchPetById.fulfilled, (state, action) => {
        const { id } = action.meta.arg;
        if (state.details[id]?.requestId !== action.meta.requestId) return;
        Object.assign(state.details[id], { status: "succeeded", data: action.payload, loadedAt: Date.now() });
      })
      .addCase(fetchPetById.rejected, (state, action) => {
        const { id } = action.meta.arg;
        if (state.details[id]?.requestId !== action.meta.requestId) return;
        Object.assign(state.details[id], { status: "failed", error: errorText(action) });
      })

      .addCase(fetchFacets.pending, (state, action) => {
        state.facets.status = "loading";
        state.facets.error = null;
        state.facets.requestId = action.meta.requestId;
      })
      .addCase(fetchFacets.fulfilled, (state, action) => {
        if (state.facets.requestId !== action.meta.requestId) return;
        Object.assign(state.facets, { status: "succeeded", data: action.payload, loadedAt: Date.now() });
      })
      .addCase(fetchFacets.rejected, (state, action) => {
        if (state.facets.requestId !== action.meta.requestId) return;
        state.facets.status = "failed";
        state.facets.error = errorText(action);
      });
  },
});

export default petsSlice.reducer;
