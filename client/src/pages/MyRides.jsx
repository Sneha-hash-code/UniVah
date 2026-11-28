import { useEffect, useState } from "react";
import { AlertTriangle, Car, CheckCircle2, Plus, X } from "lucide-react";
import { Link } from "react-router-dom";
import { API_URL } from "../config/api";
import { getButtonClassName } from "../components/common/buttonStyles";

function formatTime(timeVal) {
  if (!timeVal) return "Time TBD";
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
}

function MyRides() {
  const [activeTab, setActiveTab] = useState("upcoming");

  const [rides, setRides] = useState({
    upcoming: [],
    requested: [],
    completed: [],
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [rideToCancel, setRideToCancel] = useState(null);
  const [cancelLoading, setCancelLoading] = useState(false);
  const [cancelError, setCancelError] = useState("");
  const [cancelSuccess, setCancelSuccess] = useState("");

  useEffect(() => {
    let isMounted = true;

    const loadMyRides = async () => {
      try {
        setLoading(true);
        setError("");

        const token = localStorage.getItem("token");

        if (!token) {
          if (isMounted) setError("Please log in to view your rides.");
          return;
        }

        const [ridesRes, requestsRes] = await Promise.allSettled([
          fetch(`${API_URL}/api/rides/my-rides`, {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }),
          fetch(`${API_URL}/api/ride-requests/my`, {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }),
        ]);

        let driverRides = [];
        if (ridesRes.status === "fulfilled" && ridesRes.value.ok) {
          const data = await ridesRes.value.json();
          driverRides = data.rides || [];
        }

        let passengerRequests = [];
        if (requestsRes.status === "fulfilled" && requestsRes.value.ok) {
          const data = await requestsRes.value.json();
          passengerRequests = data.requests || [];
        }

        if (!isMounted) return;

        const upcomingRides = driverRides.filter(
          (ride) => ride.status === "Published"
        );

        const completedRides = driverRides.filter(
          (ride) => ride.status === "Completed" || ride.status === "Cancelled"
        );

        setRides({
          upcoming: upcomingRides,
          requested: passengerRequests,
          completed: completedRides,
        });
      } catch (err) {
        console.error("Fetch my rides error:", err);
        if (isMounted) {
          setError(
            err.message || "Something went wrong while fetching your rides."
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadMyRides();

    return () => {
      isMounted = false;
    };
  }, []);

  const handleCancelRide = async () => {
    if (!rideToCancel) return;

    try {
      setCancelLoading(true);
      setCancelError("");
      setCancelSuccess("");

      const token = localStorage.getItem("token");
      if (!token) {
        throw new Error("Please log in to cancel this ride.");
      }

      const response = await fetch(
        `${API_URL}/api/rides/${rideToCancel._id}/status`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            status: "Cancelled",
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to cancel ride.");
      }

      const cancelledRide = data.ride || {
        ...rideToCancel,
        status: "Cancelled",
      };

      setRides((prev) => ({
        ...prev,
        upcoming: prev.upcoming.filter((r) => r._id !== rideToCancel._id),
        completed: [cancelledRide, ...prev.completed],
      }));

      setCancelSuccess("Ride successfully cancelled.");
      setRideToCancel(null);
    } catch (err) {
      console.error("Cancel ride error:", err);
      setCancelError(err.message || "Failed to cancel ride.");
    } finally {
      setCancelLoading(false);
    }
  };

  const tabs = [
    { id: "upcoming", label: "Upcoming Drives" },
    { id: "requested", label: "Seat Requests" },
    { id: "completed", label: "Past & Cancelled" },
  ];

  const activeRides = rides[activeTab] || [];

  const formatDate = (date) => {
    if (!date) return "Date unavailable";
    return new Date(date).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  const getStatusClasses = (status) => {
    if (status === "Completed" || status === "Accepted") {
      return "bg-pine-soft text-pine border border-pine/20";
    }
    if (status === "Cancelled" || status === "Rejected") {
      return "bg-red-50 text-red-700 border border-red-200";
    }
    if (status === "Published") {
      return "bg-navy-soft text-navy border border-navy/15";
    }
    if (status === "Pending") {
      return "bg-amber-50 text-amber-800 border border-amber-200";
    }
    return "bg-stone-100 text-zinc-600";
  };

  return (
    <main className="min-h-screen bg-paper px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl">
        {/* Header */}
        <div className="flex flex-col gap-4 border-b border-stone-200 pb-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
              Trip Dashboard
            </p>
            <h1 className="mt-1 font-display text-3xl font-bold text-zinc-900">
              My Rides
            </h1>
            <p className="mt-1.5 text-sm text-zinc-600">
              Manage rides you are driving and track seat requests you have sent.
            </p>
          </div>

          <Link
            to="/offer-ride"
            className={getButtonClassName({
              variant: "primary",
              size: "md",
              className: "self-start sm:self-auto",
            })}
          >
            <Plus size={16} />
            Offer a Ride
          </Link>
        </div>

        {/* Alerts */}
        {cancelError && (
          <div className="mt-6 flex items-center justify-between rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            <span>{cancelError}</span>
            <button
              type="button"
              onClick={() => setCancelError("")}
              className="text-red-500 hover:text-red-700"
              aria-label="Dismiss error"
            >
              <X size={16} />
            </button>
          </div>
        )}

        {cancelSuccess && (
          <div className="mt-6 flex items-center justify-between rounded-xl border border-pine/25 bg-pine-soft px-4 py-3 text-sm text-pine">
            <div className="flex items-center gap-2">
              <CheckCircle2 size={16} />
              <span>{cancelSuccess}</span>
            </div>
            <button
              type="button"
              onClick={() => setCancelSuccess("")}
              className="text-pine hover:opacity-75"
              aria-label="Dismiss message"
            >
              <X size={16} />
            </button>
          </div>
        )}

        {/* Tabs */}
        <div className="mt-6 flex gap-6 overflow-x-auto border-b border-stone-200">
          {tabs.map((tab) => {
            const count = rides[tab.id]?.length || 0;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`flex shrink-0 items-center gap-2 border-b-2 pb-3 text-sm font-semibold transition-colors ${
                  active
                    ? "border-navy text-navy"
                    : "border-transparent text-zinc-500 hover:text-zinc-900"
                }`}
              >
                <span>{tab.label}</span>
                {count > 0 && (
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs tabular-nums ${
                      active
                        ? "bg-navy-soft text-navy"
                        : "bg-stone-200/70 text-zinc-600"
                    }`}
                  >
                    {count}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Loading */}
        {loading && (
          <div className="mt-6 space-y-4">
            {[1, 2].map((n) => (
              <div
                key={n}
                className="animate-pulse rounded-xl border border-stone-200 bg-white p-6"
              >
                <div className="flex justify-between">
                  <div className="h-4 w-44 rounded bg-stone-200" />
                  <div className="h-5 w-20 rounded bg-stone-200" />
                </div>
                <div className="mt-4 h-5 w-64 rounded bg-stone-200" />
                <div className="mt-4 h-4 w-48 rounded bg-stone-200" />
              </div>
            ))}
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="mt-6 rounded-xl border border-red-200 bg-red-50 p-6">
            <h2 className="font-display font-bold text-red-800">
              Unable to load your rides
            </h2>
            <p className="mt-1 text-sm text-red-700">{error}</p>
          </div>
        )}

        {/* Ride List */}
        {!loading && !error && (
          <section className="mt-6">
            {activeRides.length === 0 ? (
              <div className="rounded-xl border border-stone-200 bg-white p-10 text-center">
                <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-stone-100 text-zinc-500">
                  <Car size={20} />
                </div>

                <h2 className="mt-4 font-display text-lg font-bold text-zinc-900">
                  {activeTab === "requested"
                    ? "No seat requests yet"
                    : activeTab === "upcoming"
                    ? "No upcoming rides published"
                    : "No past or cancelled rides"}
                </h2>

                <p className="mx-auto mt-1.5 max-w-md text-sm text-zinc-600">
                  {activeTab === "requested"
                    ? "When you request a seat on another student's trip, it will show up here with its approval status."
                    : "Publish a trip when you are driving to share empty seats and split gas."}
                </p>

                <div className="mt-6 flex flex-wrap justify-center gap-3">
                  <Link
                    to="/find-ride"
                    className={getButtonClassName({
                      variant: "secondary",
                      size: "sm",
                    })}
                  >
                    Find a Ride
                  </Link>
                  <Link
                    to="/offer-ride"
                    className={getButtonClassName({
                      variant: "primary",
                      size: "sm",
                    })}
                  >
                    Offer a Ride
                  </Link>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                {activeRides.map((item) => {
                  const isRequestItem = activeTab === "requested";
                  const ride = isRequestItem ? item.ride : item.ride || item;
                  const itemStatus = isRequestItem ? item.status : ride?.status;

                  if (!ride) return null;

                  return (
                    <article
                      key={item._id}
                      className="rounded-xl border border-stone-200 bg-white p-5 sm:p-6"
                    >
                      {/* Top Meta Row */}
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex flex-wrap items-center gap-2 text-sm text-zinc-600 tabular-nums">
                          <span className="font-semibold text-zinc-900">
                            {formatDate(ride.date)}
                          </span>
                          <span className="text-zinc-300">•</span>
                          <span>{formatTime(ride.departureTime)}</span>
                          <span className="text-zinc-300">•</span>
                          <span>
                            {isRequestItem
                              ? `Driver: ${ride.driver?.name || "Student Driver"}`
                              : "You are driving"}
                          </span>
                        </div>

                        <span
                          className={`rounded-md px-2.5 py-1 text-xs font-semibold ${getStatusClasses(
                            itemStatus
                          )}`}
                        >
                          {isRequestItem
                            ? `Request: ${itemStatus}`
                            : itemStatus}
                        </span>
                      </div>

                      {/* Route & Price */}
                      <div className="mt-4 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                        <div className="flex items-stretch gap-3">
                          <div className="flex flex-col items-center py-1">
                            <span className="h-2.5 w-2.5 rounded-full border-2 border-navy bg-white" />
                            <span className="my-1 w-px flex-1 bg-stone-300" />
                            <span className="h-2.5 w-2.5 rounded-xs bg-pine" />
                          </div>

                          <div className="space-y-2">
                            <p className="font-display text-base font-bold text-zinc-900">
                              {ride.from}
                            </p>
                            <p className="font-display text-base font-bold text-zinc-900">
                              {ride.to}
                            </p>
                          </div>
                        </div>

                        <div className="text-left sm:text-right">
                          <p className="font-display text-xl font-bold text-zinc-900 tabular-nums">
                            ${ride.price}
                            <span className="ml-1 text-xs font-normal text-zinc-500">
                              / seat
                            </span>
                          </p>
                          <p className="mt-0.5 text-xs text-zinc-500 tabular-nums">
                            {ride.availableSeats}{" "}
                            {ride.availableSeats === 1 ? "seat" : "seats"} open •
                            Pay at drop-off
                          </p>
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="mt-5 flex flex-col gap-2.5 border-t border-stone-100 pt-4 sm:flex-row sm:justify-end">
                        <Link
                          to={`/ride/${ride._id}`}
                          className={getButtonClassName({
                            variant: "secondary",
                            size: "sm",
                          })}
                        >
                          View Details
                        </Link>

                        {!isRequestItem && itemStatus === "Published" && (
                          <>
                            <Link
                              to={`/manage-ride/${ride._id}`}
                              className={getButtonClassName({
                                variant: "primary",
                                size: "sm",
                              })}
                            >
                              Manage Ride
                            </Link>

                            <button
                              type="button"
                              onClick={() => setRideToCancel(ride)}
                              className={getButtonClassName({
                                variant: "danger",
                                size: "sm",
                              })}
                            >
                              Cancel Ride
                            </button>
                          </>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        )}
      </div>

      {/* Cancel Confirmation Modal */}
      {rideToCancel && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/50 px-4">
          <div className="w-full max-w-md rounded-xl border border-stone-200 bg-white p-6 shadow-xl">
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-red-50 text-red-700">
              <AlertTriangle size={22} />
            </div>

            <h2 className="mt-4 font-display text-xl font-bold text-zinc-900">
              Cancel this ride?
            </h2>

            <p className="mt-2 text-sm leading-6 text-zinc-600">
              Are you sure you want to cancel your trip from{" "}
              <span className="font-semibold text-zinc-900">
                {rideToCancel.from}
              </span>{" "}
              to{" "}
              <span className="font-semibold text-zinc-900">
                {rideToCancel.to}
              </span>
              ? This action cannot be undone.
            </p>

            <div className="mt-6 flex gap-3">
              <button
                type="button"
                onClick={() => setRideToCancel(null)}
                disabled={cancelLoading}
                className={getButtonClassName({
                  variant: "secondary",
                  size: "md",
                  className: "flex-1",
                })}
              >
                Keep Ride
              </button>

              <button
                type="button"
                onClick={handleCancelRide}
                disabled={cancelLoading}
                className={getButtonClassName({
                  variant: "dangerSolid",
                  size: "md",
                  className: "flex-1",
                })}
              >
                {cancelLoading ? "Cancelling..." : "Cancel Ride"}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

export default MyRides;
