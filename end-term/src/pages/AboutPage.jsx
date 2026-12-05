import { Link } from "react-router-dom";

const ROUTES = [
  ["/", "Home"],
  ["/about", "About"],
  ["/pets", "Pet list: search, six filters, sorting and pages"],
  ["/pets/:id", "One pet, the match explanation, shortlist and visit booking"],
  ["/match", "Describe your home and lifestyle (guests and users)"],
  ["/dashboard", "Statistics about the shelters and your adoption journey"],
  ["/visits", "Your visit bookings: reschedule and cancel (logged-in users only)"],
  ["/profile", "Your account and shortlist (logged-in users only)"],
  ["/login", "Log in with email or Google"],
  ["/signup", "Create an account"],
  ["/offline", "Shown when a page cannot be opened offline"],
  ["*", "Not found"],
];

export default function AboutPage() {
  return (
    <div className="stack">
      <h1>About PawMatch</h1>
      <section className="panel">
        <p>
          PawMatch is the end-term project of the React course. Adopters describe their home and lifestyle. The app scores 120+ real shelter
          animals for compatibility and explains each score. Adopters shortlist animals and book visit slots under shelter booking rules, record
          their decision after a visit, and track everything on a personal dashboard.
        </p>
      </section>

      <section className="panel">
        <h2>What is inside</h2>
        <ul className="plain">
          <li>React Router: nested routes, a shared layout, dynamic routes, protected routes, a 404 page, lazy-loaded pages</li>
          <li>Pets (primary entity): a fake API with search, six filters, sorting and pagination through query parameters</li>
          <li>Visits (secondary entity): full create, read, update and delete, saved per user in Firestore</li>
          <li>Visit decision (business feature): recording the outcome of a visit also removes the pet from the shortlist</li>
          <li>Match score: computed by the API from the adopter profile</li>
          <li>Firebase Authentication with password rules, and a context that shares the logged-in user</li>
          <li>Redux Toolkit: pets, visits, shortlist, profile and notices slices, async thunks and memoized selectors</li>
          <li>Custom hooks for debounce, data loading, booking rules, the shortlist and saved preferences</li>
          <li>A PWA: manifest, service worker, caching strategies, offline page, connection indicator, installable</li>
        </ul>
      </section>

      <section className="panel">
        <h2>Pages</h2>
        <div className="table-wrap">
          <table className="routes">
            <tbody>
              {ROUTES.map(([path, what]) => (
                <tr key={path}>
                  <td>
                    <code>{path}</code>
                  </td>
                  <td>{what}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <p>
        <Link to="/pets">See the pets →</Link>
      </p>
    </div>
  );
}
