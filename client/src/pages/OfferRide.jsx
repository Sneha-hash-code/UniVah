import { useState } from "react";
import { CheckCircle2, MapPin } from "lucide-react";
import { Link } from "react-router-dom";
import RideMap from "../components/rides/RideMap";
import LocationPickerInput from "../components/common/LocationPickerInput";
import { getButtonClassName } from "../components/common/buttonStyles";
import { reverseGeocodePosition } from "../utils/geocoding";
import { API_URL } from "../config/api";

function OfferRide() {
  const [formData, setFormData] = useState({
    from: "",
    to: "",
    fromCoords: null,
    toCoords: null,
    date: "",
    departureTime: "",
    seats: "1",
    price: "",
    vehicle: "",
    description: "",
  });

  const [pickMode, setPickMode] = useState(null);
  const [publishedRide, setPublishedRide] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleMapSelect = async (mode, coords) => {
    if (!mode || !coords) {
      setPickMode(null);
      return;
    }

    const [lat, lng] = coords;
    const placeholderLabel = `${lat.toFixed(4)}, ${lng.toFixed(4)}`;

    setFormData((prev) => ({
      ...prev,
      ...(mode === "pickup"
        ? { from: placeholderLabel, fromCoords: coords }
        : { to: placeholderLabel, toCoords: coords }),
    }));
    setPickMode(null);

    const resolvedName = await reverseGeocodePosition(lat, lng);
    setFormData((prev) => ({
      ...prev,
      ...(mode === "pickup"
        ? { from: resolvedName, fromCoords: coords }
        : { to: resolvedName, toCoords: coords }),
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const token = localStorage.getItem("token");

      if (!token) {
        throw new Error("Please log in to publish a ride.");
      }

      const payload = {
        from: formData.from,
        to: formData.to,
        date: formData.date,
        departureTime: formData.departureTime,
        availableSeats: Number(formData.seats),
        price: Number(formData.price),
        vehicle: formData.vehicle,
        description: formData.description,
      };

      if (Array.isArray(formData.fromCoords) && formData.fromCoords.length === 2) {
        payload.fromCoordinates = {
          lat: formData.fromCoords[0],
          lng: formData.fromCoords[1],
        };
      }

      if (Array.isArray(formData.toCoords) && formData.toCoords.length === 2) {
        payload.toCoordinates = {
          lat: formData.toCoords[0],
          lng: formData.toCoords[1],
        };
      }

      const response = await fetch(`${API_URL}/api/rides`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to publish ride");
      }

      setPublishedRide(data.ride);
    } catch (err) {
      console.error("Publish ride error:", err);
      setError(
        err.message || "Something went wrong while publishing your ride."
      );
    } finally {
      setLoading(false);
    }
  };

  if (publishedRide) {
    return (
      <main className="min-h-[80vh] bg-paper px-4 py-14">
        <div className="mx-auto max-w-lg rounded-xl border border-stone-200 bg-white p-8">
          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-pine-soft text-pine">
            <CheckCircle2 size={22} />
          </div>

          <h1 className="mt-5 font-display text-2xl font-bold text-zinc-900">
            Your ride is published
          </h1>

          <p className="mt-2 text-sm leading-6 text-zinc-600">
            Students searching this route can now see your trip and request a
            seat. You will approve each passenger before sharing pickup details.
          </p>

          <div className="mt-6 rounded-lg border border-stone-200 bg-paper p-4 text-sm">
            <p className="font-display text-base font-bold text-zinc-900">
              {publishedRide.from || formData.from} →{" "}
              {publishedRide.to || formData.to}
            </p>
            <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-zinc-600 tabular-nums">
              <span>{formData.date}</span>
              <span>•</span>
              <span>{formData.departureTime}</span>
              <span>•</span>
              <span>{formData.seats} seats</span>
              <span>•</span>
              <span className="font-semibold text-zinc-900">
                ${formData.price} / seat
              </span>
            </div>
          </div>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <Link
              to={`/manage-ride/${publishedRide._id}`}
              className={getButtonClassName({
                variant: "primary",
                size: "md",
                className: "flex-1",
              })}
            >
              Manage This Ride
            </Link>

            <Link
              to="/my-rides"
              className={getButtonClassName({
                variant: "secondary",
                size: "md",
                className: "flex-1",
              })}
            >
              Go to My Rides
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-paper px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <div className="mb-8 border-b border-stone-200 pb-6">
          <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
            Share Empty Seats
          </p>
          <h1 className="mt-1.5 font-display text-3xl font-bold text-zinc-900">
            Offer a Ride
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-zinc-600">
            Search for a campus landmark, city, or street address—or drop pins
            directly on the map to set your exact pickup and drop-off points.
          </p>
        </div>

        <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
          {/* Form Column */}
          <form
            onSubmit={handleSubmit}
            className="rounded-xl border border-stone-200 bg-white p-6 sm:p-8 lg:col-span-7"
          >
            {/* Route & Schedule */}
            <section>
              <h2 className="font-display text-base font-bold text-zinc-900">
                1. Route &amp; Schedule
              </h2>

              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <LocationPickerInput
                  id="from"
                  name="from"
                  label="Leaving from"
                  labelClassName="mb-1.5 block text-sm font-medium text-zinc-700"
                  placeholder="e.g. Louisiana Tech University or address"
                  value={formData.from}
                  dotColor="navy"
                  required
                  isPickingOnMap={pickMode === "pickup"}
                  onPickOnMap={() =>
                    setPickMode((prev) =>
                      prev === "pickup" ? null : "pickup"
                    )
                  }
                  onChange={(val, coords) =>
                    setFormData((prev) => ({
                      ...prev,
                      from: val,
                      fromCoords: coords,
                    }))
                  }
                />

                <LocationPickerInput
                  id="to"
                  name="to"
                  label="Going to"
                  labelClassName="mb-1.5 block text-sm font-medium text-zinc-700"
                  placeholder="e.g. Walmart Ruston, Monroe, or address"
                  value={formData.to}
                  dotColor="pine"
                  required
                  isPickingOnMap={pickMode === "destination"}
                  onPickOnMap={() =>
                    setPickMode((prev) =>
                      prev === "destination" ? null : "destination"
                    )
                  }
                  onChange={(val, coords) =>
                    setFormData((prev) => ({
                      ...prev,
                      to: val,
                      toCoords: coords,
                    }))
                  }
                />

                <div>
                  <label
                    htmlFor="date"
                    className="mb-1.5 block text-sm font-medium text-zinc-700"
                  >
                    Departure date
                  </label>
                  <input
                    id="date"
                    name="date"
                    type="date"
                    value={formData.date}
                    onChange={handleChange}
                    required
                    className="w-full rounded-lg border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-zinc-900 outline-none transition focus:border-navy focus:ring-2 focus:ring-navy/10"
                  />
                </div>

                <div>
                  <label
                    htmlFor="departureTime"
                    className="mb-1.5 block text-sm font-medium text-zinc-700"
                  >
                    Departure time
                  </label>
                  <input
                    id="departureTime"
                    name="departureTime"
                    type="time"
                    value={formData.departureTime}
                    onChange={handleChange}
                    required
                    className="w-full rounded-lg border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-zinc-900 outline-none transition focus:border-navy focus:ring-2 focus:ring-navy/10"
                  />
                </div>
              </div>
            </section>

            {/* Seats, Price & Vehicle */}
            <section className="mt-8 border-t border-stone-200 pt-7">
              <h2 className="font-display text-base font-bold text-zinc-900">
                2. Seats, Price &amp; Vehicle
              </h2>

              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="seats"
                    className="mb-1.5 block text-sm font-medium text-zinc-700"
                  >
                    Available seats
                  </label>
                  <select
                    id="seats"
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

                <div>
                  <label
                    htmlFor="price"
                    className="mb-1.5 block text-sm font-medium text-zinc-700"
                  >
                    Contribution per seat
                  </label>
                  <div className="relative">
                    <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-medium text-zinc-500">
                      $
                    </span>
                    <input
                      id="price"
                      name="price"
                      type="number"
                      min="0"
                      step="0.01"
                      value={formData.price}
                      onChange={handleChange}
                      placeholder="15.00"
                      required
                      className="w-full rounded-lg border border-stone-300 bg-white py-2.5 pl-8 pr-3.5 text-sm text-zinc-900 tabular-nums outline-none transition placeholder:text-zinc-400 focus:border-navy focus:ring-2 focus:ring-navy/10"
                    />
                  </div>
                </div>

                <div className="sm:col-span-2">
                  <label
                    htmlFor="vehicle"
                    className="mb-1.5 block text-sm font-medium text-zinc-700"
                  >
                    Vehicle make, model &amp; color
                  </label>
                  <input
                    id="vehicle"
                    name="vehicle"
                    type="text"
                    value={formData.vehicle}
                    onChange={handleChange}
                    placeholder="e.g. Silver Toyota Camry"
                    required
                    className="w-full rounded-lg border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-zinc-900 outline-none transition placeholder:text-zinc-400 focus:border-navy focus:ring-2 focus:ring-navy/10"
                  />
                </div>
              </div>
            </section>

            {/* Notes */}
            <section className="mt-8 border-t border-stone-200 pt-7">
              <label
                htmlFor="description"
                className="block font-display text-base font-bold text-zinc-900"
              >
                3. Pickup notes{" "}
                <span className="font-normal text-zinc-400">(optional)</span>
              </label>
              <p className="mt-1 text-xs text-zinc-500">
                Mention luggage space, exact campus meetup spot, or drop-off
                flexibility.
              </p>

              <textarea
                id="description"
                name="description"
                value={formData.description}
                onChange={handleChange}
                rows="3"
                placeholder="e.g. Leaving from Tolliver Hall parking lot. Room for one backpack or small duffel per rider."
                className="mt-3 w-full resize-y rounded-lg border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-zinc-900 outline-none transition placeholder:text-zinc-400 focus:border-navy focus:ring-2 focus:ring-navy/10"
              />
            </section>

            {error && (
              <div className="mt-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
                {error}
              </div>
            )}

            <div className="mt-8 flex flex-col gap-3 border-t border-stone-200 pt-6 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs text-zinc-500">
                Only drivers authorized to work off-campus may earn money on
                UniVah.
              </p>
              <button
                type="submit"
                disabled={loading}
                className={getButtonClassName({
                  variant: "primary",
                  size: "lg",
                  className: "shrink-0",
                })}
              >
                {loading ? "Publishing..." : "Publish Ride"}
              </button>
            </div>
          </form>

          {/* Sticky Interactive Route Map & Driver Guide */}
          <aside className="space-y-5 lg:sticky lg:top-28 lg:col-span-5">
            <div className="rounded-xl border border-stone-200 bg-white p-4">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="font-display text-sm font-bold text-zinc-900">
                    Interactive Route Preview
                  </h2>
                  <p className="text-xs text-zinc-500">
                    Type a place or click a button to pin directly on the map.
                  </p>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      setPickMode((prev) =>
                        prev === "pickup" ? null : "pickup"
                      )
                    }
                    className={`inline-flex items-center gap-1 rounded-md border px-2.5 py-1 text-xs font-medium transition-colors ${
                      pickMode === "pickup"
                        ? "border-navy bg-navy text-white"
                        : "border-stone-300 bg-white text-zinc-700 hover:bg-stone-50"
                    }`}
                  >
                    <MapPin size={12} />
                    Pin Pickup (A)
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      setPickMode((prev) =>
                        prev === "destination" ? null : "destination"
                      )
                    }
                    className={`inline-flex items-center gap-1 rounded-md border px-2.5 py-1 text-xs font-medium transition-colors ${
                      pickMode === "destination"
                        ? "border-pine bg-pine text-white"
                        : "border-stone-300 bg-white text-zinc-700 hover:bg-stone-50"
                    }`}
                  >
                    <MapPin size={12} />
                    Pin Drop-off (B)
                  </button>
                </div>
              </div>

              <RideMap
                pickup={formData.from || "Ruston, LA"}
                destination={formData.to || "Monroe, LA"}
                pickupCoords={formData.fromCoords}
                destinationCoords={formData.toCoords}
                pickMode={pickMode}
                onMapSelect={handleMapSelect}
                heightClass="h-64"
              />
            </div>

            <div className="rounded-xl border border-stone-200 bg-white p-5">
              <h3 className="font-display text-sm font-bold text-zinc-900">
                Before you publish
              </h3>
              <ul className="mt-3 space-y-2.5 text-xs leading-5 text-zinc-600">
                <li>
                  • Pick a specific spot like Tolliver Hall, Walmart Supercenter,
                  or an exact street address so riders know where to meet.
                </li>
                <li>
                  • Include your car color and model so riders can spot you
                  easily at pickup.
                </li>
                <li>
                  • Only authorized drivers allowed to work off-campus may earn
                  money through UniVah.
                </li>
              </ul>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}

export default OfferRide;
