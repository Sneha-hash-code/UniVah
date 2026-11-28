import { useEffect, useMemo, useState } from "react";
import { useLocation, Link } from "react-router-dom";
import { ArrowRight, Search, SlidersHorizontal, X } from "lucide-react";

import RideCard from "../components/rides/RideCard";
import RideMap from "../components/rides/RideMap";
import { getButtonClassName } from "../components/common/buttonStyles";
import { locations } from "../data/locations";
import { API_URL } from "../config/api";

const QUICK_ROUTES = [
  ["Ruston, LA", "Monroe, LA"],
  ["Ruston, LA", "Shreveport, LA"],
  ["Ruston, LA", "Grambling, LA"],
  ["Ruston, LA", "Alexandria, LA"],
];

function FindRide() {
  const location = useLocation();

  const [formData, setFormData] = useState({
    from: location.state?.from || "",
    to: location.state?.to || "",
    date: location.state?.date || "",
    seats: location.state?.seats || "1",
  });

  const [searchedRoute, setSearchedRoute] = useState(
    location.state?.from || location.state?.to
      ? {
          pickup: location.state?.from || "",
          destination: location.state?.to || "",
        }
      : null
  );
  const [hasSearched, setHasSearched] = useState(
    Boolean(location.state?.from || location.state?.to || location.state?.date)
  );
  const [sortBy, setSortBy] = useState("soonest");
  const [searchTrigger, setSearchTrigger] = useState(
    location.state?.from || location.state?.to ? 1 : 0
  );

  const [rides, setRides] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchRides = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(`${API_URL}/api/rides`);
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Failed to fetch rides");
        }

        setRides(data.rides || []);
      } catch (err) {
        console.error("Fetch rides error:", err);
        setError(err.message || "Something went wrong while loading rides");
      } finally {
        setLoading(false);
      }
    };

    fetchRides();
  }, []);

  useEffect(() => {
    if (searchTrigger === 0) return;

    const resultsSection = document.getElementById("ride-results");
    if (resultsSection) {
      setTimeout(() => {
        resultsSection.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      }, 100);
    }
  }, [searchTrigger]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSearch = (e) => {
    e.preventDefault();
    setSearchedRoute({
      pickup: formData.from,
      destination: formData.to,
    });
    setHasSearched(true);
    setSearchTrigger((prev) => prev + 1);
  };

  const handleQuickRoute = (from, to) => {
    setFormData((prev) => ({
      ...prev,
      from,
      to,
    }));
    setSearchedRoute({
      pickup: from,
      destination: to,
    });
    setHasSearched(true);
    setSearchTrigger((prev) => prev + 1);
  };

  const handleClearSearch = () => {
    setFormData({
      from: "",
      to: "",
      date: "",
      seats: "1",
    });
    setSearchedRoute(null);
    setHasSearched(false);
  };

  const filteredRides = useMemo(() => {
    const matching = hasSearched
      ? rides.filter((ride) => {
          const matchesFrom =
            !formData.from ||
            ride.from.toLowerCase().includes(formData.from.toLowerCase());

          const matchesTo =
            !formData.to ||
            ride.to.toLowerCase().includes(formData.to.toLowerCase());

          const matchesSeats = ride.availableSeats >= Number(formData.seats);

          const matchesDate =
            !formData.date ||
            (ride.date && !isNaN(new Date(ride.date).getTime())
              ? new Date(ride.date).toISOString().split("T")[0] === formData.date
              : false);

          return matchesFrom && matchesTo && matchesSeats && matchesDate;
        })
      : rides;

    const copy = [...matching];
    if (sortBy === "price-asc") {
      copy.sort((a, b) => Number(a.price) - Number(b.price));
    } else if (sortBy === "seats-desc") {
      copy.sort((a, b) => Number(b.availableSeats) - Number(a.availableSeats));
    } else {
      copy.sort((a, b) => new Date(a.date) - new Date(b.date));
    }
    return copy;
  }, [rides, hasSearched, formData, sortBy]);

  const formatDate = (dateVal) => {
    if (!dateVal) return "N/A";
    const d = new Date(dateVal);
    if (isNaN(d.getTime())) return String(dateVal);
    return d.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  const formatTime = (timeVal) => {
    if (!timeVal) return "N/A";
    if (/^\d{1,2}:\d{2}$/.test(timeVal)) {
      const d = new Date(`1970-01-01T${timeVal}`);
      if (!isNaN(d.getTime())) {
        return d.toLocaleTimeString("en-US", {
          hour: "numeric",
          minute: "2-digit",
        });
      }
    }
    return timeVal;
  };

  return (
    <div className="min-h-screen bg-paper">
      {/* Compact Search Header */}
      <section className="border-b border-stone-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
                Available Student Trips
              </p>
              <h1 className="mt-1 font-display text-3xl font-bold text-zinc-900">
                Find a Ride
              </h1>
            </div>

            <Link
              to="/offer-ride"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-navy transition-colors hover:text-navy-hover"
            >
              Driving this route? Offer a ride
              <ArrowRight size={15} />
            </Link>
          </div>

          {/* Search Form */}
          <form
            onSubmit={handleSearch}
            className="mt-6 rounded-xl border border-stone-200 bg-paper p-4"
          >
            <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-12 lg:items-end">
              <div className="lg:col-span-3">
                <label
                  htmlFor="find-from"
                  className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-zinc-500"
                >
                  From
                </label>
                <select
                  id="find-from"
                  name="from"
                  value={formData.from}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-zinc-900 outline-none transition focus:border-navy focus:ring-2 focus:ring-navy/10"
                >
                  <option value="">Any pickup location</option>
                  {Object.values(locations).map((loc) => (
                    <option key={loc.name} value={loc.name}>
                      {loc.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="lg:col-span-3">
                <label
                  htmlFor="find-to"
                  className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-zinc-500"
                >
                  To
                </label>
                <select
                  id="find-to"
                  name="to"
                  value={formData.to}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-zinc-900 outline-none transition focus:border-navy focus:ring-2 focus:ring-navy/10"
                >
                  <option value="">Any destination</option>
                  {Object.values(locations).map((loc) => (
                    <option key={loc.name} value={loc.name}>
                      {loc.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="lg:col-span-2">
                <label
                  htmlFor="find-date"
                  className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-zinc-500"
                >
                  Date
                </label>
                <input
                  id="find-date"
                  type="date"
                  name="date"
                  value={formData.date}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2.5 text-sm text-zinc-900 outline-none transition focus:border-navy focus:ring-2 focus:ring-navy/10"
                />
              </div>

              <div className="lg:col-span-2">
                <label
                  htmlFor="find-seats"
                  className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-zinc-500"
                >
                  Seats needed
                </label>
                <select
                  id="find-seats"
                  name="seats"
                  value={formData.seats}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-zinc-900 outline-none transition focus:border-navy focus:ring-2 focus:ring-navy/10"
                >
                  <option value="1">1 seat</option>
                  <option value="2">2 seats</option>
                  <option value="3">3 seats</option>
                  <option value="4">4 seats</option>
                  <option value="5">5 seats</option>
                  <option value="6">6 seats</option>
                </select>
              </div>

              <div className="flex gap-2 md:col-span-2 lg:col-span-2">
                <button
                  type="submit"
                  className={getButtonClassName({
                    variant: "primary",
                    size: "md",
                    fullWidth: true,
                    className: "h-[42px]",
                  })}
                >
                  <Search size={16} />
                  Search
                </button>
                {hasSearched && (
                  <button
                    type="button"
                    onClick={handleClearSearch}
                    title="Clear filters"
                    aria-label="Clear search filters"
                    className="inline-flex h-[42px] shrink-0 items-center justify-center rounded-lg border border-stone-300 bg-white px-3 text-zinc-600 transition-colors hover:bg-stone-50 hover:text-zinc-900"
                  >
                    <X size={16} />
                  </button>
                )}
              </div>
            </div>
          </form>

          {/* Popular Route Pills */}
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-zinc-500">
              Popular routes:
            </span>
            {QUICK_ROUTES.map(([from, to]) => {
              const active = formData.from === from && formData.to === to;
              return (
                <button
                  key={`${from}-${to}`}
                  type="button"
                  onClick={() => handleQuickRoute(from, to)}
                  className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                    active
                      ? "border-navy bg-navy text-white"
                      : "border-stone-200 bg-white text-zinc-700 hover:border-stone-300 hover:bg-stone-50"
                  }`}
                >
                  {from.replace(", LA", "")} → {to.replace(", LA", "")}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Main Split Workspace: Results + Sticky Map */}
      <section
        id="ride-results"
        className="mx-auto max-w-7xl scroll-mt-20 px-4 py-8 sm:px-6 lg:px-8 lg:py-10"
      >
        <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
          {/* Left: Ride Results */}
          <div className="lg:col-span-7">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-lg font-bold text-zinc-900">
                  {loading
                    ? "Checking available rides..."
                    : `${filteredRides.length} ${
                        filteredRides.length === 1 ? "ride" : "rides"
                      } available`}
                </h2>
                {searchedRoute && (
                  <p className="mt-0.5 text-sm text-zinc-600">
                    {searchedRoute.pickup || "Any pickup"} →{" "}
                    {searchedRoute.destination || "Any destination"}
                  </p>
                )}
              </div>

              {!loading && !error && filteredRides.length > 1 && (
                <div className="flex items-center gap-2">
                  <SlidersHorizontal size={14} className="text-zinc-400" />
                  <select
                    aria-label="Sort rides"
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 outline-none focus:border-navy"
                  >
                    <option value="soonest">Earliest date</option>
                    <option value="price-asc">Lowest price</option>
                    <option value="seats-desc">Most seats</option>
                  </select>
                </div>
              )}
            </div>

            {loading && (
              <div className="space-y-4">
                {[1, 2, 3].map((n) => (
                  <div
                    key={n}
                    className="animate-pulse rounded-xl border border-stone-200 bg-white p-5"
                  >
                    <div className="flex justify-between">
                      <div className="h-4 w-36 rounded bg-stone-200" />
                      <div className="h-5 w-16 rounded bg-stone-200" />
                    </div>
                    <div className="mt-4 space-y-2.5">
                      <div className="h-4 w-48 rounded bg-stone-200" />
                      <div className="h-4 w-40 rounded bg-stone-200" />
                    </div>
                    <div className="mt-5 flex items-center justify-between border-t border-stone-100 pt-4">
                      <div className="flex items-center gap-3">
                        <div className="h-9 w-9 rounded-full bg-stone-200" />
                        <div className="h-4 w-28 rounded bg-stone-200" />
                      </div>
                      <div className="h-8 w-24 rounded-lg bg-stone-200" />
                    </div>
                  </div>
                ))}
              </div>
            )}

            {!loading && error && (
              <div className="rounded-xl border border-red-200 bg-red-50 p-6">
                <p className="font-semibold text-red-800">
                  Unable to load rides
                </p>
                <p className="mt-1 text-sm text-red-700">{error}</p>
              </div>
            )}

            {!loading && !error && filteredRides.length > 0 && (
              <div className="space-y-4">
                {filteredRides.map((ride) => (
                  <RideCard
                    key={ride._id || ride.id}
                    ride={{
                      ...ride,
                      id: ride._id || ride.id,
                      date: formatDate(ride.date),
                      departureTime: formatTime(ride.departureTime),
                    }}
                  />
                ))}
              </div>
            )}

            {!loading && !error && filteredRides.length === 0 && (
              <div className="rounded-xl border border-stone-200 bg-white p-8 text-center">
                <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-stone-100 text-zinc-500">
                  <Search size={20} />
                </div>

                <h3 className="mt-4 font-display text-lg font-bold text-zinc-900">
                  No matching rides right now
                </h3>

                <p className="mx-auto mt-1.5 max-w-md text-sm leading-6 text-zinc-600">
                  Try widening your pickup location, clearing the date filter,
                  or checking another route.
                </p>

                <div className="mt-6 flex flex-wrap justify-center gap-3">
                  {hasSearched && (
                    <button
                      type="button"
                      onClick={handleClearSearch}
                      className={getButtonClassName({
                        variant: "primary",
                        size: "sm",
                      })}
                    >
                      Show all rides
                    </button>
                  )}
                  <Link
                    to="/offer-ride"
                    className={getButtonClassName({
                      variant: "secondary",
                      size: "sm",
                    })}
                  >
                    Offer a Ride
                  </Link>
                </div>
              </div>
            )}
          </div>

          {/* Right: Sticky Route Map */}
          <aside className="lg:sticky lg:top-24 lg:col-span-5">
            <div className="rounded-xl border border-stone-200 bg-white p-4">
              <div className="mb-3 flex items-center justify-between">
                <h3 className="font-display text-sm font-bold text-zinc-900">
                  Route Map
                </h3>
                <span className="text-xs text-zinc-500">
                  {searchedRoute?.pickup || formData.from || "Ruston, LA"} →{" "}
                  {searchedRoute?.destination || formData.to || "Monroe, LA"}
                </span>
              </div>

              <RideMap
                pickup={searchedRoute?.pickup || formData.from}
                destination={searchedRoute?.destination || formData.to}
                heightClass="h-72 lg:h-[380px]"
              />

              <p className="mt-3 text-xs leading-5 text-zinc-500">
                Exact campus pickup spots (like the Student Center or parking
                lots) are confirmed directly once a driver accepts your request.
              </p>
            </div>
          </aside>
        </div>
      </section>
    </div>
  );
}

export default FindRide;
