import { useEffect, useRef, useState } from "react";
import { MapPin, X } from "lucide-react";
import {
  filterKnownLocations,
  matchKnownLocation,
  searchAddressSuggestions,
} from "../../utils/geocoding";

function LocationPickerInput({
  id,
  name,
  label,
  placeholder = "City, campus building, or address",
  value = "",
  onChange,
  required = false,
  onPickOnMap,
  isPickingOnMap = false,
  dotColor = "navy",
  labelClassName = "mb-1.5 block text-xs font-semibold uppercase tracking-wide text-zinc-500",
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [osmState, setOsmState] = useState({ query: "", suggestions: [] });
  const [searchingOsm, setSearchingOsm] = useState(false);
  const containerRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(event) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target)
      ) {
        setIsOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const trimmedQuery = value.trim();

  useEffect(() => {
    if (!isOpen || trimmedQuery.length < 3) {
      return;
    }

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        setSearchingOsm(true);
        const results = await searchAddressSuggestions(
          trimmedQuery,
          controller.signal
        );
        setOsmState({ query: trimmedQuery, suggestions: results });
      } catch (err) {
        if (err.name !== "AbortError") {
          setOsmState({ query: trimmedQuery, suggestions: [] });
        }
      } finally {
        setSearchingOsm(false);
      }
    }, 350);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [trimmedQuery, isOpen]);

  const curatedMatches = filterKnownLocations(value);

  // Avoid duplicate names between curated list and Nominatim results
  const curatedNames = new Set(curatedMatches.map((m) => m.name.toLowerCase()));
  const osmSuggestions =
    isOpen && trimmedQuery.length >= 3 && osmState.query === trimmedQuery
      ? osmState.suggestions
      : [];
  const filteredOsm = osmSuggestions.filter(
    (item) => !curatedNames.has(item.name.toLowerCase())
  );

  const handleInputChange = (e) => {
    const nextText = e.target.value;
    const known = matchKnownLocation(nextText);
    onChange(nextText, known ? known.position : null);
    if (nextText.trim().length < 3) {
      setSearchingOsm(false);
    }
    setIsOpen(true);
  };

  const handleSelectOption = (option) => {
    onChange(option.name, option.position);
    setSearchingOsm(false);
    setIsOpen(false);
  };

  const handleClear = () => {
    onChange("", null);
    setOsmState({ query: "", suggestions: [] });
    setSearchingOsm(false);
  };

  return (
    <div ref={containerRef} className="relative">
      {label && (
        <label htmlFor={id || name} className={labelClassName}>
          {label}
        </label>
      )}

      <div className="relative flex items-center">
        <span
          className={`pointer-events-none absolute left-3 h-2.5 w-2.5 shrink-0 ${
            dotColor === "pine"
              ? "rounded-xs bg-pine"
              : "rounded-full border-2 border-navy bg-white"
          }`}
          aria-hidden="true"
        />

        <input
          id={id || name}
          name={name}
          type="text"
          autoComplete="off"
          value={value}
          onFocus={() => setIsOpen(true)}
          onChange={handleInputChange}
          placeholder={placeholder}
          required={required}
          className={`w-full rounded-lg border border-stone-300 bg-white py-2.5 pl-8 text-sm text-zinc-900 outline-none transition placeholder:text-zinc-400 focus:border-navy focus:ring-2 focus:ring-navy/10 ${
            onPickOnMap && value
              ? "pr-16"
              : onPickOnMap || value
                ? "pr-9"
                : "pr-3.5"
          }`}
        />

        <div className="absolute right-2 flex items-center gap-1">
          {value && (
            <button
              type="button"
              onClick={handleClear}
              aria-label={`Clear ${label || name}`}
              className="rounded p-1 text-zinc-400 transition-colors hover:bg-stone-100 hover:text-zinc-700"
            >
              <X size={14} />
            </button>
          )}

          {onPickOnMap && (
            <button
              type="button"
              onClick={() => {
                setIsOpen(false);
                onPickOnMap();
              }}
              title="Pick location on map"
              aria-label={`Pick ${label || name} on map`}
              className={`rounded p-1 transition-colors ${
                isPickingOnMap
                  ? "bg-navy text-white"
                  : "text-zinc-500 hover:bg-stone-100 hover:text-navy"
              }`}
            >
              <MapPin size={15} />
            </button>
          )}
        </div>
      </div>

      {isOpen && (
        <div className="absolute left-0 right-0 z-30 mt-1.5 max-h-72 overflow-y-auto rounded-xl border border-stone-200 bg-white p-1.5 shadow-lg">
          {curatedMatches.length > 0 && (
            <div>
              <p className="px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                Campus &amp; Local Places
              </p>
              {curatedMatches.map((loc) => (
                <button
                  key={loc.name}
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => handleSelectOption(loc)}
                  className="flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-sm transition-colors hover:bg-stone-100"
                >
                  <div className="min-w-0">
                    <p className="truncate font-medium text-zinc-900">
                      {loc.name}
                    </p>
                    <p className="truncate text-xs text-zinc-500">{loc.city}</p>
                  </div>
                  <span className="shrink-0 rounded bg-stone-100 px-2 py-0.5 text-[11px] font-medium text-zinc-600">
                    {loc.category}
                  </span>
                </button>
              ))}
            </div>
          )}

          {searchingOsm && (
            <p className="px-2.5 py-2 text-xs text-zinc-500">
              Searching matching addresses...
            </p>
          )}

          {!searchingOsm && filteredOsm.length > 0 && (
            <div className={curatedMatches.length > 0 ? "mt-1 border-t border-stone-100 pt-1" : ""}>
              <p className="px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                Matching Addresses
              </p>
              {filteredOsm.map((item, idx) => (
                <button
                  key={`${item.name}-${idx}`}
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => handleSelectOption(item)}
                  className="flex w-full items-start gap-2 rounded-lg px-2.5 py-2 text-left text-sm transition-colors hover:bg-stone-100"
                >
                  <MapPin
                    size={14}
                    className="mt-0.5 shrink-0 text-zinc-400"
                  />
                  <div className="min-w-0">
                    <p className="truncate font-medium text-zinc-900">
                      {item.name}
                    </p>
                    <p className="truncate text-xs text-zinc-500">
                      {item.subtitle}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          )}

          {!searchingOsm &&
            curatedMatches.length === 0 &&
            filteredOsm.length === 0 && (
              <div className="px-3 py-2.5 text-xs text-zinc-500">
                Keep typing an address or click the{" "}
                <span className="font-semibold text-zinc-700">map pin</span> to
                drop a spot directly on the map.
              </div>
            )}
        </div>
      )}
    </div>
  );
}

export default LocationPickerInput;
