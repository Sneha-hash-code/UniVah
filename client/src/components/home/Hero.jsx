import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Search, ArrowRight } from "lucide-react";
import { locations } from "../../data/locations";
import { getButtonClassName } from "../common/buttonStyles";
import heroCarpoolImg from "../../assets/hero-carpool.jpg";

function Hero() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    from: "",
    to: "",
    date: "",
    seats: "1",
  });

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSearch = (e) => {
    e.preventDefault();
    navigate("/find-ride", { state: formData });
  };

  return (
    <section className="bg-paper pb-12 pt-4 sm:pb-16 sm:pt-6">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Photographic Hero Banner */}
        <div className="relative overflow-hidden rounded-2xl border border-stone-200 bg-zinc-900">
          <img
            src={heroCarpoolImg}
            alt="Students loading luggage into a sedan on campus before a shared trip"
            className="h-[420px] w-full object-cover object-center sm:h-[480px] lg:h-[520px]"
          />

          <div
            className="absolute inset-0 bg-gradient-to-r from-zinc-950/85 via-zinc-950/55 to-zinc-950/20"
            aria-hidden="true"
          />

          <div className="absolute inset-0 flex flex-col justify-end p-6 sm:p-10 lg:justify-center lg:p-14">
            <div className="max-w-xl">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-stone-300">
                Ruston, Louisiana • Student Carpooling
              </p>

              <h1 className="mt-3 font-display text-3xl font-bold leading-[1.12] text-white sm:text-5xl">
                Share the drive across campus and the I-20 corridor.
              </h1>

              <p className="mt-4 max-w-lg text-base leading-relaxed text-stone-200 sm:text-lg">
                Connect with verified students heading between Ruston,
                Grambling, Monroe, and Shreveport. Split fuel costs and pay in
                person at drop-off.
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <Link
                  to="/offer-ride"
                  className="inline-flex items-center gap-2 rounded-lg border border-white/30 bg-white/10 px-4 py-2.5 text-sm font-semibold text-white backdrop-blur-sm transition-colors hover:bg-white/20"
                >
                  Driving somewhere? Offer a ride
                  <ArrowRight size={15} />
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Integrated Search Bar */}
        <div className="relative z-10 mx-auto -mt-8 max-w-6xl px-2 sm:-mt-10 sm:px-6">
          <form
            onSubmit={handleSearch}
            className="rounded-xl border border-stone-200 bg-white p-4 shadow-md sm:p-5"
          >
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-12 lg:items-end">
              <div className="lg:col-span-3">
                <label
                  htmlFor="hero-from"
                  className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-zinc-500"
                >
                  Leaving from
                </label>
                <select
                  id="hero-from"
                  name="from"
                  value={formData.from}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-zinc-900 outline-none transition focus:border-navy focus:ring-2 focus:ring-navy/10"
                >
                  <option value="">Any pickup</option>
                  {Object.values(locations).map((loc) => (
                    <option key={loc.name} value={loc.name}>
                      {loc.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="lg:col-span-3">
                <label
                  htmlFor="hero-to"
                  className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-zinc-500"
                >
                  Going to
                </label>
                <select
                  id="hero-to"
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
                  htmlFor="hero-date"
                  className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-zinc-500"
                >
                  Date
                </label>
                <input
                  id="hero-date"
                  name="date"
                  type="date"
                  value={formData.date}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2.5 text-sm text-zinc-900 outline-none transition focus:border-navy focus:ring-2 focus:ring-navy/10"
                />
              </div>

              <div className="lg:col-span-2">
                <label
                  htmlFor="hero-seats"
                  className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-zinc-500"
                >
                  Seats
                </label>
                <select
                  id="hero-seats"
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

              <div className="sm:col-span-2 lg:col-span-2">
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
              </div>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}

export default Hero;
