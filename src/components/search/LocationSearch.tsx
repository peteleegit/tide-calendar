import { useState, useCallback, useRef, useEffect } from "react";
import { useCalendarContext } from "../../context/CalendarContext";
import { useGeocoding } from "../../hooks";
import "./LocationSearch.css";

export function LocationSearch() {
  const { userLocation, setUserLocation, stationsLoading } = useCalendarContext();
  const { results, loading, error, search, clear } = useGeocoding();
  const [query, setQuery] = useState("");
  const [showResults, setShowResults] = useState(false);
  const debounceRef = useRef<ReturnType<typeof setTimeout>>();
  const containerRef = useRef<HTMLDivElement>(null);

  const handleInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const value = e.target.value;
      setQuery(value);

      // Debounce search
      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
      }

      if (value.trim().length >= 3) {
        debounceRef.current = setTimeout(() => {
          search(value);
          setShowResults(true);
        }, 500);
      } else {
        clear();
        setShowResults(false);
      }
    },
    [search, clear]
  );

  const handleSelectResult = useCallback(
    (result: { lat: string; lon: string; display_name: string }) => {
      setUserLocation({
        lat: parseFloat(result.lat),
        lng: parseFloat(result.lon),
        address: result.display_name,
      });
      setQuery(result.display_name.split(",")[0]);
      setShowResults(false);
      clear();
    },
    [setUserLocation, clear]
  );

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setShowResults(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className="location-search" ref={containerRef}>
      <div className="search-input-container">
        <input
          type="text"
          className="search-input"
          placeholder={
            stationsLoading
              ? "Loading stations..."
              : "Search for a US coastal city..."
          }
          value={query}
          onChange={handleInputChange}
          onFocus={() => results.length > 0 && setShowResults(true)}
          disabled={stationsLoading}
        />
        {loading && <span className="search-loading">Searching...</span>}
      </div>

      {showResults && results.length > 0 && (
        <ul className="search-results">
          {results.map((result, index) => (
            <li
              key={index}
              className="search-result-item"
              onClick={() => handleSelectResult(result)}
            >
              {result.display_name}
            </li>
          ))}
        </ul>
      )}

      {error && <p className="search-error">{error}</p>}

      {userLocation && (
        <p className="current-location">
          Current: {userLocation.address.split(",").slice(0, 2).join(", ")}
        </p>
      )}
    </div>
  );
}
