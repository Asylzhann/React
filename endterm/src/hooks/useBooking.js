import { useMemo, useCallback } from "react";
import { useVisits } from "./useVisits";
import { checkVisit } from "../utils/visits";
import { todayIso } from "../utils/format";

// The business logic of "Book a visit": the rules (checkVisit) applied to the user's own visits.
// `book` throws an Error with the reason when a rule is broken.
export function useBooking(pet) {
  const { signedIn, visits, status, error, loaded, reload, add } = useVisits();
  const today = useMemo(todayIso, []);

  const book = useCallback(
    async (raw) => {
      const result = checkVisit({ ...raw, petId: pet.id }, visits, today);
      if (result.error) throw new Error(result.error);
      return add(pet, result.values);
    },
    [pet, visits, today, add]
  );

  return { signedIn, visits, today, status, error, loaded, reload, book };
}
