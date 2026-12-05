import { useEffect, useCallback } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useAuth } from "../context/AuthContext";
import { fetchVisits, addVisit, updateVisit, cancelVisit, recordOutcome } from "../store/visits/visitsSlice";
import { selectVisits, selectVisitsStatus, selectVisitsError, selectVisitsLoaded } from "../store/visits/visitsSelectors";
import { useRefreshOnReconnect } from "./useRefreshOnReconnect";

// The logged-in user's visit bookings (the secondary entity): the visits and the create / update / cancel actions.
// For a guest nothing is loaded and `visits` is empty.
export function useVisits() {
  const dispatch = useDispatch();
  const { user } = useAuth();
  const uid = user?.uid;
  const visits = useSelector(selectVisits);
  const status = useSelector(selectVisitsStatus);
  const error = useSelector(selectVisitsError);
  const loaded = useSelector(selectVisitsLoaded);

  useEffect(() => {
    if (uid) dispatch(fetchVisits({ uid }));
  }, [dispatch, uid]);

  const reload = useCallback(() => dispatch(fetchVisits({ uid, force: true })), [dispatch, uid]);
  useRefreshOnReconnect(Boolean(uid) && status === "failed", reload);

  // add and update return a promise that rejects with the error, so a form can show it
  const add = useCallback(
    (pet, values) =>
      dispatch(addVisit({ uid, values: { petId: pet.id, petName: pet.name, species: pet.species, shelter: pet.shelter, ...values } })).unwrap(),
    [dispatch, uid]
  );
  const update = useCallback((id, changes) => dispatch(updateVisit({ uid, id, changes })).unwrap(), [dispatch, uid]);
  const decide = useCallback((visit, values) => dispatch(recordOutcome({ uid, visit, values })).unwrap(), [dispatch, uid]);
  const cancel = useCallback((visit) => dispatch(cancelVisit({ uid, id: visit.id, petName: visit.petName })), [dispatch, uid]);

  return { signedIn: Boolean(uid), visits, status, error, loaded, reload, add, update, decide, cancel };
}
