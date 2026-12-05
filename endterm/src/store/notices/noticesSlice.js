import { createSlice, nanoid } from "@reduxjs/toolkit";
import { addVisit, updateVisit, cancelVisit, recordOutcome } from "../visits/visitsSlice";
import { addToShortlist, removeFromShortlist } from "../shortlist/shortlistSlice";
import { saveProfile } from "../profile/profileSlice";
import { errorText } from "../helpers";
import { formatDate } from "../../utils/format";

// Short messages shown at the top of every page ("Visit booked."). They live in the store
// because they must survive a change of page.
const noticesSlice = createSlice({
  name: "notices",
  initialState: { items: [] },
  reducers: {
    pushNotice: {
      reducer: (state, action) => {
        state.items.push(action.payload);
      },
      prepare: (kind, text) => ({ payload: { id: nanoid(), kind, text } }),
    },
    dismissNotice: (state, action) => {
      state.items = state.items.filter((notice) => notice.id !== action.payload);
    },
  },
  extraReducers: (builder) => {
    const add = (state, action, kind, text) => {
      state.items.push({ id: action.meta.requestId, kind, text });
    };

    builder
      .addCase(addVisit.fulfilled, (state, action) => {
        const { petName, date, time } = action.payload;
        add(state, action, "success", `Visit booked: ${petName}, ${formatDate(date)} at ${time}.`);
      })
      .addCase(updateVisit.fulfilled, (state, action) => add(state, action, "success", "The visit was updated."))
      .addCase(recordOutcome.fulfilled, (state, action) => {
        const { petName, outcome, leftShortlist } = action.payload;
        const text = outcome === "adopted" ? `Congratulations on adopting ${petName}!` : `Saved your decision about ${petName}.`;
        add(state, action, "success", leftShortlist ? `${text} It was removed from your shortlist.` : text);
      })
      .addCase(cancelVisit.fulfilled, (state, action) => add(state, action, "success", `Your visit with ${action.payload.petName} was cancelled.`))
      .addCase(addToShortlist.fulfilled, (state, action) => add(state, action, "success", `${action.payload.name} was added to your shortlist.`))
      .addCase(removeFromShortlist.fulfilled, (state, action) => add(state, action, "success", `${action.payload.name} was removed from your shortlist.`))
      .addCase(saveProfile.fulfilled, (state, action) => add(state, action, "success", "Your adopter profile was saved."));

    // Errors of actions that have no form to show them in.
    const failures = [
      [cancelVisit, "cancel the visit"],
      [recordOutcome, "save the decision"],
      [addToShortlist, "add the pet to your shortlist"],
      [removeFromShortlist, "remove the pet from your shortlist"],
    ];
    failures.forEach(([thunk, what]) =>
      builder.addCase(thunk.rejected, (state, action) => add(state, action, "error", `Could not ${what}: ${errorText(action)}`))
    );
  },
});

export const { pushNotice, dismissNotice } = noticesSlice.actions;
export const selectNotices = (state) => state.notices.items;
export default noticesSlice.reducer;
