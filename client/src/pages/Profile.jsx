import { useState } from "react";
import {
  ArrowRight,
  Calendar,
  Car,
  CheckCircle2,
  LogOut,
  Mail,
  MapPin,
  Phone,
  Search,
  ShieldCheck,
} from "lucide-react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { getButtonClassName } from "../components/common/buttonStyles";

function Profile() {
  const { user, logout } = useAuth();
  const [activeTab, setActiveTab] = useState("overview");

  const isDriver = user?.role?.toLowerCase() === "driver";

  return (
    <main className="min-h-screen bg-paper px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl">
        {/* Profile Header Card */}
        <section className="rounded-xl border border-stone-200 bg-white p-6 sm:p-8">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-4">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl bg-navy font-display text-2xl font-bold text-white sm:h-20 sm:w-20">
                {user?.name ? user.name.charAt(0).toUpperCase() : "U"}
              </div>

              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="font-display text-2xl font-bold text-zinc-900">
                    {user?.name || "Student User"}
                  </h1>

                  <span
                    className={`inline-flex items-center rounded-md px-2.5 py-0.5 text-xs font-semibold capitalize ${
                      isDriver
                        ? "bg-pine-soft text-pine"
                        : "bg-navy-soft text-navy"
                    }`}
                  >
                    {user?.role || "Passenger"}
                  </span>
                </div>

                <p className="mt-1 text-sm text-zinc-600">
                  {user?.email} • Ruston, LA
                </p>

                <p className="mt-1.5 inline-flex items-center gap-1.5 text-xs font-medium text-pine">
                  <CheckCircle2 size={13} />
                  Verified student account
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {isDriver ? (
                <Link
                  to="/offer-ride"
                  className={getButtonClassName({
                    variant: "primary",
                    size: "sm",
                  })}
                >
                  <Car size={15} />
                  Offer a Ride
                </Link>
              ) : (
                <Link
                  to="/find-ride"
                  className={getButtonClassName({
                    variant: "primary",
                    size: "sm",
                  })}
                >
                  <Search size={15} />
                  Find a Ride
                </Link>
              )}

              <button
                type="button"
                onClick={logout}
                className={getButtonClassName({
                  variant: "danger",
                  size: "sm",
                })}
              >
                <LogOut size={15} />
                Sign Out
              </button>
            </div>
          </div>

          {/* Navigation Tabs */}
          <div className="mt-7 flex gap-6 border-b border-stone-200">
            <button
              type="button"
              onClick={() => setActiveTab("overview")}
              className={`border-b-2 pb-3 text-sm font-semibold transition-colors ${
                activeTab === "overview"
                  ? "border-navy text-navy"
                  : "border-transparent text-zinc-500 hover:text-zinc-900"
              }`}
            >
              Overview
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("account")}
              className={`border-b-2 pb-3 text-sm font-semibold transition-colors ${
                activeTab === "account"
                  ? "border-navy text-navy"
                  : "border-transparent text-zinc-500 hover:text-zinc-900"
              }`}
            >
              Account Details
            </button>
          </div>
        </section>

        {activeTab === "overview" && (
          <div className="mt-6 grid gap-6 lg:grid-cols-12">
            {/* Left: Activity & Quick Links */}
            <div className="space-y-6 lg:col-span-8">
              {/* Summary Strip */}
              <div className="grid gap-4 sm:grid-cols-3">
                <div className="rounded-xl border border-stone-200 bg-white p-5">
                  <p className="text-xs font-medium uppercase tracking-wider text-zinc-500">
                    {isDriver ? "Rides Published" : "Rides Taken"}
                  </p>
                  <p className="mt-2 font-display text-2xl font-bold text-zinc-900 tabular-nums">
                    {isDriver
                      ? user?.stats?.ridesPublished ?? 0
                      : user?.stats?.ridesTaken ?? 0}
                  </p>
                </div>

                <div className="rounded-xl border border-stone-200 bg-white p-5">
                  <p className="text-xs font-medium uppercase tracking-wider text-zinc-500">
                    Community Rating
                  </p>
                  <p className="mt-2 font-display text-2xl font-bold text-zinc-900 tabular-nums">
                    {user?.stats?.rating ? `${user.stats.rating} / 5` : "New"}
                  </p>
                </div>

                <div className="rounded-xl border border-stone-200 bg-white p-5">
                  <p className="text-xs font-medium uppercase tracking-wider text-zinc-500">
                    {isDriver ? "Passengers" : "Trips Shared"}
                  </p>
                  <p className="mt-2 font-display text-2xl font-bold text-zinc-900 tabular-nums">
                    {isDriver
                      ? user?.stats?.passengers ?? 0
                      : user?.stats?.ridesTaken ?? 0}
                  </p>
                </div>
              </div>

              {/* Quick Actions */}
              <div className="rounded-xl border border-stone-200 bg-white p-6">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-base font-bold text-zinc-900">
                    Quick Access
                  </h2>
                  <Link
                    to="/my-rides"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-navy hover:text-navy-hover"
                  >
                    Open My Rides
                    <ArrowRight size={13} />
                  </Link>
                </div>

                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <Link
                    to="/my-rides"
                    className="group rounded-lg border border-stone-200 bg-paper p-4 transition-colors hover:border-navy/40"
                  >
                    <div className="flex items-center justify-between">
                      <Calendar size={18} className="text-navy" />
                      <ArrowRight
                        size={14}
                        className="text-zinc-400 transition-transform group-hover:translate-x-0.5 group-hover:text-navy"
                      />
                    </div>
                    <h3 className="mt-3 font-display text-sm font-bold text-zinc-900">
                      My Rides &amp; Bookings
                    </h3>
                    <p className="mt-1 text-xs leading-5 text-zinc-600">
                      Track upcoming rides, pending seat requests, and past
                      trips.
                    </p>
                  </Link>

                  {isDriver ? (
                    <Link
                      to="/offer-ride"
                      className="group rounded-lg border border-stone-200 bg-paper p-4 transition-colors hover:border-navy/40"
                    >
                      <div className="flex items-center justify-between">
                        <Car size={18} className="text-pine" />
                        <ArrowRight
                          size={14}
                          className="text-zinc-400 transition-transform group-hover:translate-x-0.5 group-hover:text-navy"
                        />
                      </div>
                      <h3 className="mt-3 font-display text-sm font-bold text-zinc-900">
                        Publish a New Ride
                      </h3>
                      <p className="mt-1 text-xs leading-5 text-zinc-600">
                        Share open seats on your next drive around Ruston or
                        I-20.
                      </p>
                    </Link>
                  ) : (
                    <Link
                      to="/find-ride"
                      className="group rounded-lg border border-stone-200 bg-paper p-4 transition-colors hover:border-navy/40"
                    >
                      <div className="flex items-center justify-between">
                        <MapPin size={18} className="text-navy" />
                        <ArrowRight
                          size={14}
                          className="text-zinc-400 transition-transform group-hover:translate-x-0.5 group-hover:text-navy"
                        />
                      </div>
                      <h3 className="mt-3 font-display text-sm font-bold text-zinc-900">
                        Search Available Rides
                      </h3>
                      <p className="mt-1 text-xs leading-5 text-zinc-600">
                        Browse upcoming student departures to Monroe,
                        Shreveport, and beyond.
                      </p>
                    </Link>
                  )}
                </div>
              </div>

              {/* Community Notice */}
              <div className="flex items-start gap-3.5 rounded-xl border border-stone-200 bg-white p-5">
                <ShieldCheck size={20} className="mt-0.5 shrink-0 text-pine" />
                <div>
                  <h3 className="font-display text-sm font-bold text-zinc-900">
                    UniVah Community Standards
                  </h3>
                  <p className="mt-1 text-xs leading-5 text-zinc-600">
                    All rides on UniVah are coordinated directly between members
                    with transparent vehicle details and cash-on-arrival
                    contributions.
                  </p>
                </div>
              </div>
            </div>

            {/* Right: Contact Sidebar */}
            <aside className="lg:col-span-4">
              <div className="rounded-xl border border-stone-200 bg-white p-6">
                <h2 className="font-display text-base font-bold text-zinc-900">
                  Contact Information
                </h2>

                <dl className="mt-5 space-y-4 text-sm">
                  <div className="flex items-start gap-3">
                    <Mail size={16} className="mt-0.5 shrink-0 text-zinc-400" />
                    <div className="min-w-0">
                      <dt className="text-xs text-zinc-500">Email</dt>
                      <dd className="truncate font-medium text-zinc-900">
                        {user?.email || "N/A"}
                      </dd>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <Phone size={16} className="mt-0.5 shrink-0 text-zinc-400" />
                    <div>
                      <dt className="text-xs text-zinc-500">Phone</dt>
                      <dd className="font-medium text-zinc-900 tabular-nums">
                        {user?.phone || "Not provided"}
                      </dd>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <MapPin size={16} className="mt-0.5 shrink-0 text-zinc-400" />
                    <div>
                      <dt className="text-xs text-zinc-500">Home Base</dt>
                      <dd className="font-medium text-zinc-900">
                        Ruston, Louisiana
                      </dd>
                    </div>
                  </div>
                </dl>
              </div>
            </aside>
          </div>
        )}

        {activeTab === "account" && (
          <div className="mt-6 rounded-xl border border-stone-200 bg-white p-6 sm:p-8">
            <h2 className="font-display text-lg font-bold text-zinc-900">
              Personal Information
            </h2>
            <p className="mt-1 text-sm text-zinc-600">
              Your registered account details on UniVah.
            </p>

            <dl className="mt-6 grid gap-4 sm:grid-cols-2">
              <div className="rounded-lg border border-stone-200 bg-paper p-4">
                <dt className="text-xs font-medium uppercase tracking-wider text-zinc-500">
                  Full Name
                </dt>
                <dd className="mt-1 text-sm font-semibold text-zinc-900">
                  {user?.name || "N/A"}
                </dd>
              </div>

              <div className="rounded-lg border border-stone-200 bg-paper p-4">
                <dt className="text-xs font-medium uppercase tracking-wider text-zinc-500">
                  Email Address
                </dt>
                <dd className="mt-1 text-sm font-semibold text-zinc-900">
                  {user?.email || "N/A"}
                </dd>
              </div>

              <div className="rounded-lg border border-stone-200 bg-paper p-4">
                <dt className="text-xs font-medium uppercase tracking-wider text-zinc-500">
                  Phone Number
                </dt>
                <dd className="mt-1 text-sm font-semibold text-zinc-900 tabular-nums">
                  {user?.phone || "Not provided"}
                </dd>
              </div>

              <div className="rounded-lg border border-stone-200 bg-paper p-4">
                <dt className="text-xs font-medium uppercase tracking-wider text-zinc-500">
                  Account Role
                </dt>
                <dd className="mt-1 text-sm font-semibold capitalize text-zinc-900">
                  {user?.role || "Passenger"}
                </dd>
              </div>
            </dl>

            <div className="mt-8 flex justify-end border-t border-stone-200 pt-6">
              <button
                type="button"
                onClick={logout}
                className={getButtonClassName({
                  variant: "danger",
                  size: "md",
                })}
              >
                <LogOut size={15} />
                Sign Out of UniVah
              </button>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}

export default Profile;
