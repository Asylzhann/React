import { collection, doc, getDoc, getDocs, addDoc, setDoc, updateDoc, deleteDoc } from "firebase/firestore";
import { db, isFirebaseConfigured } from "../firebase";
import { NOT_CONFIGURED } from "./authService";

// All Firestore calls are here. Every user has their own data under users/{uid}/ and the rules in
// firestore.rules let a user read and write only their own documents.
//
//   users/{uid}/profile/main       { home, kids, otherPets, allergies, activity, experience }
//   users/{uid}/visits/{id}        { petId, petName, species, shelter, date, time, note, createdAt }
//   users/{uid}/shortlist/{petId}  { name, species, breed, shelter, savedAt }

const MESSAGES = {
  "permission-denied": "Firestore refused the request. Publish the rules from firestore.rules in the Firebase console.",
  unavailable: "Network problem. Check your connection and try again.",
  "failed-precondition": "Firestore is not ready. Create the database in the Firebase console.",
  "resource-exhausted": "The Firestore quota is used up for today.",
};

const OFFLINE = "You are offline. Connect to the internet to change your data.";

// Runs a Firestore call and turns its errors into messages a person can read.
async function run(action, { write = false } = {}) {
  if (!isFirebaseConfigured || !db) throw new Error(NOT_CONFIGURED);
  if (write && typeof navigator !== "undefined" && navigator.onLine === false) throw new Error(OFFLINE);
  try {
    return await action();
  } catch (err) {
    throw new Error(MESSAGES[err?.code] || err?.message || "Something went wrong. Please try again.");
  }
}

const userCollection = (uid, name) => collection(db, "users", uid, name);
const userDoc = (uid, name, id) => doc(db, "users", uid, name, id);

async function readAll(uid, name) {
  const snapshot = await getDocs(userCollection(uid, name));
  return snapshot.docs.map((item) => ({ id: item.id, ...item.data() }));
}

// ---- adopter profile (one document) ----
export const loadProfile = (uid) =>
  run(async () => {
    const snapshot = await getDoc(userDoc(uid, "profile", "main"));
    return snapshot.exists() ? snapshot.data() : null;
  });

export const storeProfile = (uid, profile) =>
  run(
    async () => {
      await setDoc(userDoc(uid, "profile", "main"), profile);
      return profile;
    },
    { write: true }
  );

// ---- visits (the secondary entity: full CRUD) ----
export const loadVisits = (uid) => run(() => readAll(uid, "visits"));

export const createVisit = (uid, values) =>
  run(
    async () => {
      const data = { ...values, createdAt: Date.now() };
      const ref = await addDoc(userCollection(uid, "visits"), data);
      return { id: ref.id, ...data };
    },
    { write: true }
  );

export const changeVisit = (uid, id, changes) =>
  run(
    async () => {
      await updateDoc(userDoc(uid, "visits", id), changes);
      return { id, changes };
    },
    { write: true }
  );

// The business feature: record the outcome of a visit. A final decision (adopted / not a fit) also takes the pet
// off the shortlist, so two collections change together.
export const decideVisit = (uid, id, changes, petId, leaveShortlist) =>
  run(
    async () => {
      await updateDoc(userDoc(uid, "visits", id), changes);
      if (leaveShortlist) await deleteDoc(userDoc(uid, "shortlist", petId));
      return { id, changes };
    },
    { write: true }
  );

export const removeVisit = (uid, id) =>
  run(
    async () => {
      await deleteDoc(userDoc(uid, "visits", id));
      return id;
    },
    { write: true }
  );

// ---- shortlist ----
export const loadShortlist = (uid) => run(() => readAll(uid, "shortlist"));

export const saveToShortlist = (uid, pet) =>
  run(
    async () => {
      const data = { name: pet.name, species: pet.species, breed: pet.breed, shelter: pet.shelter, savedAt: Date.now() };
      await setDoc(userDoc(uid, "shortlist", pet.id), data);
      return { id: pet.id, ...data };
    },
    { write: true }
  );

export const removeFromShortlist = (uid, petId) =>
  run(
    async () => {
      await deleteDoc(userDoc(uid, "shortlist", petId));
      return petId;
    },
    { write: true }
  );
