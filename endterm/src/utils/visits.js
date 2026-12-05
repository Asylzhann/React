import { OUTCOMES, VISIT_TIMES, CLOSED_WEEKDAY, MAX_UPCOMING_VISITS, BOOKING_WINDOW_DAYS } from "../constants";
import { daysBetween } from "./format";

const weekday = (iso) => new Date(`${iso}T00:00:00`).getDay();

// A visit is upcoming until its day has passed. `today` is "2026-08-12".
export const isUpcoming = (visit, today) => visit.date >= today;

// The time slots of a day that are still free for this user.
export const freeTimes = (date, visits, ignoreId = null) =>
  VISIT_TIMES.filter((time) => !visits.some((visit) => visit.id !== ignoreId && visit.date === date && visit.time === time));

// The booking rules. Pure function: checks the values against the user's other visits.
// Returns { values } when the booking is allowed, or { error } with the reason.
export function checkVisit(raw, visits, today, ignoreId = null) {
  const others = visits.filter((visit) => visit.id !== ignoreId);
  if (!raw.date || Number.isNaN(Date.parse(raw.date))) return { error: "Choose a valid date." };
  const away = daysBetween(today, raw.date);
  if (away < 1) return { error: "Visits must be booked at least one day ahead." };
  if (away > BOOKING_WINDOW_DAYS) return { error: `Visits can be booked up to ${BOOKING_WINDOW_DAYS} days ahead.` };
  if (weekday(raw.date) === CLOSED_WEEKDAY) return { error: "The shelters are closed on Mondays." };
  if (!VISIT_TIMES.includes(raw.time)) return { error: "Choose a time slot." };
  if (others.some((visit) => visit.date === raw.date && visit.time === raw.time)) return { error: "You already have a visit at that time." };
  if (raw.petId && others.some((visit) => visit.petId === raw.petId && isUpcoming(visit, today))) return { error: "You already have an upcoming visit with this pet." };
  if (!ignoreId && others.filter((visit) => isUpcoming(visit, today)).length >= MAX_UPCOMING_VISITS) {
    return { error: `You can have at most ${MAX_UPCOMING_VISITS} upcoming visits. Cancel one first.` };
  }
  return { values: { date: raw.date, time: raw.time, note: (raw.note || "").trim().slice(0, 200) } };
}

// The rules for recording what happened after a visit.
// Returns { values } or { error }. `visit` is the saved visit the outcome belongs to.
export function checkOutcome(raw, visit, today) {
  if (visit.date >= today) return { error: "You can record the decision after the day of the visit." };
  if (visit.outcome === "adopted") return { error: "This visit is already marked as adopted." };
  if (!OUTCOMES.some((o) => o.value === raw.outcome)) return { error: "Choose what happened." };
  const reason = (raw.reason || "").trim();
  if (raw.outcome === "not-fit" && reason.length < 3) return { error: "Tell us briefly why it was not a good fit." };
  return { values: { outcome: raw.outcome, outcomeNote: reason.slice(0, 200) } };
}
