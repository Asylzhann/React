import { useEffect, useCallback, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useAuth } from "../context/AuthContext";
import { fetchShortlist, addToShortlist, removeFromShortlist } from "../store/shortlist/shortlistSlice";
import { selectShortlist } from "../store/dashboard/dashboardSelectors";

// The logged-in user's shortlisted pets.
export function useShortlist() {
  const dispatch = useDispatch();
  const { user } = useAuth();
  const uid = user?.uid;
  const shortlist = useSelector(selectShortlist);
  const status = useSelector((state) => state.shortlist.list.status);
  const loaded = useSelector((state) => state.shortlist.list.loadedAt !== null);

  useEffect(() => {
    if (uid) dispatch(fetchShortlist({ uid }));
  }, [dispatch, uid]);

  const savedIds = useMemo(() => new Set(shortlist.map((pet) => pet.id)), [shortlist]);
  const isSaved = useCallback((petId) => savedIds.has(petId), [savedIds]);

  // Adds the pet, or removes it when it is already on the shortlist.
  const toggle = useCallback(
    (pet) => {
      if (savedIds.has(pet.id)) dispatch(removeFromShortlist({ uid, id: pet.id, name: pet.name }));
      else dispatch(addToShortlist({ uid, pet }));
    },
    [dispatch, uid, savedIds]
  );

  const reload = useCallback(() => dispatch(fetchShortlist({ uid, force: true })), [dispatch, uid]);

  return { signedIn: Boolean(uid), shortlist, status, loaded, isSaved, toggle, reload };
}
