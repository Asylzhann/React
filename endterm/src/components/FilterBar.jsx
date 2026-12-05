import SearchInput from "./SearchInput";
import { AGE_GROUPS, GENDERS, PAGE_SIZES, SIZES, SORTS } from "../constants";

// Search box, filters, sort and page size. It does not own the values:
// they come from the URL (props) and every change is reported with onChange({ field: value }).
export default function FilterBar({ filters, options, onChange, onReset, onReload }) {
  const select = (label, key, choices) => (
    <label className="field">
      {label}
      <select value={filters[key]} onChange={(e) => onChange({ [key]: e.target.value })}>
        <option value="">All</option>
        {choices.map((choice) => (
          <option key={choice}>{choice}</option>
        ))}
      </select>
    </label>
  );

  const check = (label, key) => (
    <label className="check">
      <input type="checkbox" checked={filters[key]} onChange={(e) => onChange({ [key]: e.target.checked ? "1" : "" })} />
      {label}
    </label>
  );

  const hasFilters =
    filters.search || filters.species || filters.size || filters.age || filters.gender || filters.shelter || filters.kids || filters.hypo || filters.sort !== "name";

  return (
    <div className="filters">
      <SearchInput value={filters.search} onSearch={(q) => onChange({ q })} placeholder="Search by name, breed or description" label="Search pets" />
      <div className="controls">
        {select("Species", "species", options.species)}
        {select("Size", "size", SIZES)}
        {select("Age", "age", AGE_GROUPS)}
        {select("Gender", "gender", GENDERS)}
        {select("Shelter", "shelter", options.shelters)}
        {check("Good with kids", "kids")}
        {check("Hypoallergenic", "hypo")}
      </div>
      <div className="controls">
        <label className="field">
          Sort
          <select value={filters.sort} onChange={(e) => onChange({ sort: e.target.value === "name" ? "" : e.target.value })}>
            {SORTS.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
        </label>
        <label className="field">
          Per page
          <select value={filters.limit} onChange={(e) => onChange({ limit: e.target.value })}>
            {PAGE_SIZES.map((size) => (
              <option key={size}>{size}</option>
            ))}
          </select>
        </label>
        <button type="button" onClick={onReload}>
          Reload
        </button>
        {hasFilters && (
          <button type="button" onClick={onReset}>
            Reset
          </button>
        )}
      </div>
    </div>
  );
}
