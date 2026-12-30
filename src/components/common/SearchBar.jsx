import { Search, X } from "lucide-react";

function SearchBar({
  value,
  onChange,
  placeholder = "Search...",
  className = "",
  ariaLabel = "Search",
}) {
  return (
    <div className={`input-group ${className}`.trim()}>
      <span className="input-group-text bg-white">
        <Search size={17} aria-hidden="true" />
      </span>
      <input
        type="search"
        className="form-control border-start-0"
        value={value}
        onChange={(event) => onChange?.(event.target.value)}
        placeholder={placeholder}
        aria-label={ariaLabel}
      />
      {value && (
        <button
          type="button"
          className="btn btn-outline-secondary"
          onClick={() => onChange?.("")}
          aria-label="Clear search"
        >
          <X size={17} aria-hidden="true" />
        </button>
      )}
    </div>
  );
}

export default SearchBar;
