import { useEffect, useCallback } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useAuth } from "../context/AuthContext";
import { usePersistedState } from "./usePersistedState";
import { fetchProfile, saveProfile } from "../store/profile/profileSlice";
import { EMPTY_PROFILE, isProfileFilled } from "../utils/matching";

// The adopter profile used for matching.
// A logged-in user's profile is saved in Firestore; a guest's stays in this browser (temporary preference).
export function useProfile() {
  const dispatch = useDispatch();
  const { user } = useAuth();
  const uid = user?.uid;
  const stored = useSelector((state) => state.profile.data);
  const status = useSelector((state) => state.profile.status);
  const error = useSelector((state) => state.profile.error);
  const loadedAt = useSelector((state) => state.profile.loadedAt);
  const [guestProfile, setGuestProfile] = usePersistedState("profile", EMPTY_PROFILE);

  useEffect(() => {
    if (uid) dispatch(fetchProfile({ uid }));
  }, [dispatch, uid]);

  const profile = uid ? stored ?? EMPTY_PROFILE : guestProfile;

  // Returns a promise: a form can wait for it and show an error.
  const save = useCallback(
    async (values) => {
      if (uid) await dispatch(saveProfile({ uid, profile: values })).unwrap();
      else setGuestProfile(values);
    },
    [dispatch, uid, setGuestProfile]
  );

  const reload = useCallback(() => dispatch(fetchProfile({ uid, force: true })), [dispatch, uid]);

  return { signedIn: Boolean(uid), profile, filled: isProfileFilled(profile), loaded: uid ? loadedAt !== null : true, status, error, save, reload };
}
