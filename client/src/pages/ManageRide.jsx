import { useEffect, useState } from "react";
import {
  ArrowLeft,
  Car,
  Check,
  CheckCircle2,
  Mail,
  ShieldCheck,
  Users,
  X,
} from "lucide-react";
import { Link, useParams } from "react-router-dom";

import { useRide } from "../context/RideContext";
import { API_URL } from "../config/api";
import UserAvatar from "../components/common/UserAvatar";
import { getButtonClassName } from "../components/common/buttonStyles";
import { getVerificationSummary } from "../utils/verification";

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

function getStatusBadgeClasses(status) {
  if (status === "Completed" || status === "Accepted") {
    return "bg-pine-soft text-pine border border-pine/20";
  }
  if (status === "Cancelled" || status === "Rejected") {
    return "bg-red-50 text-red-700 border border-red-200";
  }
  if (status === "Pending") {
    return "bg-amber-50 text-amber-800 border border-amber-200";
  }
  return "bg-navy-soft text-navy border border-navy/15";
}

function ManageRide() {
  const params = useParams();
  const rideId = params.rideId || params.id;

  const {
    getRideRequests,
    updateRequestStatus,
    completeRide,
    loading: requestLoading,
  } = useRide();

  const [ride, setRide] = useState(null);
  const [requests, setRequests] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [actionError, setActionError] = useState("");
  const [actionSuccess, setActionSuccess] = useState("");
  const [completeLoading, setCompleteLoading] = useState(false);
  const [cancelLoading, setCancelLoading] = useState(false);

  useEffect(() => {
    let isMounted = true;

    const fetchRideData = async () => {
      try {
        setLoading(true);
        setError("");

        if (!rideId) {
          throw new Error("No ride ID provided.");
        }

        const token = localStorage.getItem("token");
        if (!token) {
          throw new Error("Please log in to manage this ride.");
        }

        const rideResponse = await fetch(`${API_URL}/api/rides/${rideId}`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const rideData = await rideResponse.json();
        if (!rideResponse.ok) {
          throw new Error(rideData.message || "Failed to fetch ride");
        }

        if (isMounted) {
          setRide(rideData.ride);
        }

        const rideRequests = await getRideRequests(rideId);
        if (isMounted) {
          setRequests(rideRequests || []);
        }
      } catch (err) {
        console.error("Manage ride error:", err);
        if (isMounted) {
          setError(
            err.message || "Something went wrong while loading the ride."
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchRideData();

    return () => {
      isMounted = false;
    };
  }, [rideId, getRideRequests]);

  const handleCompleteRide = async () => {
    try {
      setCompleteLoading(true);
      setActionError("");
      setActionSuccess("");

      let updatedRideData;
      if (completeRide) {
        const res = await completeRide(rideId);
        updatedRideData = res?.ride;
      } else {
        const token = localStorage.getItem("token");
        const response = await fetch(
          `${API_URL}/api/rides/${rideId}/complete`,
          {
            method: "PATCH",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
          }
        );
        const data = await response.json();
        if (!response.ok) {
          throw new Error(data.message || "Failed to complete ride");
        }
        updatedRideData = data.ride;
      }

      if (updatedRideData) {
        setRide(updatedRideData);
      } else {
        setRide((prev) => (prev ? { ...prev, status: "Completed" } : prev));
      }

      setActionSuccess("Ride marked as completed.");
    } catch (err) {
      console.error("Complete ride error:", err);
      setActionError(err.message || "Failed to complete ride.");
    } finally {
      setCompleteLoading(false);
    }
  };

  const handleCancelRide = async () => {
    try {
      setCancelLoading(true);
      setActionError("");
      setActionSuccess("");

      const token = localStorage.getItem("token");
      if (!token) {
        throw new Error("Please log in to cancel this ride.");
      }

      const response = await fetch(`${API_URL}/api/rides/${rideId}/status`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          status: "Cancelled",
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || "Failed to cancel ride.");
      }

      if (data?.ride) {
        setRide(data.ride);
      } else {
        setRide((prev) => (prev ? { ...prev, status: "Cancelled" } : prev));
      }

      setActionSuccess("Ride successfully cancelled.");
    } catch (err) {
      console.error("Cancel ride error:", err);
      setActionError(err.message || "Failed to cancel ride.");
    } finally {
      setCancelLoading(false);
    }
  };

  const handleRequestStatus = async (requestId, status) => {
    try {
      setActionError("");
      setActionSuccess("");

      const data = await updateRequestStatus(requestId, status);

      if (data?.request) {
        setRequests((current) =>
          current.map((request) =>
            request._id === requestId ? data.request : request
          )
        );
      }

      if (data?.ride) {
        setRide(data.ride);
      }
    } catch (err) {
      console.error("Update request error:", err);
      setActionError(err.message || "Failed to update passenger request.");
    }
  };

  const pendingRequests = requests.filter(
    (request) => request.status === "Pending"
  );

  const formatDate = (date) => {
    if (!date) return "Date unavailable";
    return new Date(date).toLocaleDateString("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  if (loading) {
    return (
      <main className="min-h-screen bg-paper px-4 py-10 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-5xl">
          <Link
            to="/my-rides"
            className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-zinc-600 hover:text-navy"
          >
            <ArrowLeft size={16} />
            Back to My Rides
          </Link>

          <div className="rounded-xl border border-stone-200 bg-white p-10 text-center">
            <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-stone-300 border-t-navy" />
            <p className="mt-3 text-sm font-medium text-zinc-600">
              Loading ride management...
            </p>
          </div>
        </div>
      </main>
    );
  }

  if (error || !ride) {
    return (
      <main className="min-h-screen bg-paper px-4 py-10 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-5xl">
          <Link
            to="/my-rides"
            className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-zinc-600 hover:text-navy"
          >
            <ArrowLeft size={16} />
            Back to My Rides
          </Link>

          <div className="rounded-xl border border-red-200 bg-red-50 p-8 text-center">
            <h2 className="font-display text-lg font-bold text-red-800">
              Unable to load ride
            </h2>
            <p className="mt-1.5 text-sm text-red-700">
              {error || "Ride not found."}
            </p>
            <Link
              to="/my-rides"
              className={getButtonClassName({
                variant: "primary",
                size: "sm",
                className: "mt-5",
              })}
            >
              Return to My Rides
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-paper px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl">
        <Link
          to="/my-rides"
          className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-zinc-600 transition-colors hover:text-navy"
        >
          <ArrowLeft size={16} />
          Back to My Rides
        </Link>

        {/* Page Header */}
        <div className="flex flex-col gap-4 border-b border-stone-200 pb-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
              Driver Controls
            </p>
            <h1 className="mt-1 font-display text-3xl font-bold text-zinc-900">
              Manage Ride
            </h1>
            <p className="mt-1.5 text-sm text-zinc-600">
              Review passenger seat requests and update your trip status.
            </p>
          </div>

          <span
            className={`w-fit rounded-md px-3 py-1 text-xs font-semibold ${getStatusBadgeClasses(
              ride.status
            )}`}
          >
            Status: {ride.status || "Published"}
          </span>
        </div>

        {/* Alerts */}
        {actionError && (
          <div className="mt-6 flex items-center justify-between rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            <span>{actionError}</span>
            <button
              type="button"
              onClick={() => setActionError("")}
              className="text-red-500 hover:text-red-700"
              aria-label="Dismiss error"
            >
              <X size={16} />
            </button>
          </div>
        )}

        {actionSuccess && (
          <div className="mt-6 flex items-center justify-between rounded-xl border border-pine/25 bg-pine-soft px-4 py-3 text-sm text-pine">
            <div className="flex items-center gap-2">
              <CheckCircle2 size={16} />
              <span>{actionSuccess}</span>
            </div>
            <button
              type="button"
              onClick={() => setActionSuccess("")}
              className="text-pine hover:opacity-75"
              aria-label="Dismiss message"
            >
              <X size={16} />
            </button>
          </div>
        )}

        <div className="mt-6 grid gap-8 lg:grid-cols-12 lg:items-start">
          {/* Left: Passenger Requests Queue */}
          <section className="lg:col-span-7">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2 className="font-display text-lg font-bold text-zinc-900">
                  Passenger Requests
                </h2>
                <p className="text-xs text-zinc-500">
                  Accept or decline riders wanting to join this trip.
                </p>
              </div>

              <span className="rounded-md bg-navy-soft px-2.5 py-1 text-xs font-semibold text-navy tabular-nums">
                {pendingRequests.length} Pending
              </span>
            </div>

            {requests.length === 0 ? (
              <div className="rounded-xl border border-stone-200 bg-white p-8 text-center">
                <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-stone-100 text-zinc-500">
                  <Users size={20} />
                </div>
                <h3 className="mt-4 font-display text-base font-bold text-zinc-900">
                  No passenger requests yet
                </h3>
                <p className="mt-1 text-sm text-zinc-600">
                  Requests will appear here as soon as students ask to join your
                  ride.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {requests.map((request) => {
                  const passengerVerification = getVerificationSummary(
                    request.passenger
                  );
                  return (
                  <article
                    key={request._id}
                    className="rounded-xl border border-stone-200 bg-white p-5"
                  >
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                      <div className="flex items-center gap-3.5">
                        <UserAvatar
                          src={request.passenger?.avatar}
                          name={request.passenger?.name || "Passenger"}
                          size="md"
                          variant="soft"
                        />

                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <h3 className="truncate font-display text-sm font-bold text-zinc-900">
                              {request.passenger?.name || "Student Passenger"}
                            </h3>
                            {passengerVerification.badgeLabel && (
                              <span
                                className={`inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[10px] font-semibold ${
                                  passengerVerification.isVerified
                                    ? "bg-pine-soft text-pine"
                                    : "bg-navy-soft text-navy"
                                }`}
                              >
                                <ShieldCheck size={10} />
                                {passengerVerification.badgeLabel}
                              </span>
                            )}
                          </div>
                          {request.passenger?.email && (
                            <a
                              href={`mailto:${request.passenger.email}`}
                              className="mt-0.5 inline-flex items-center gap-1 truncate text-xs text-zinc-500 hover:text-navy"
                            >
                              <Mail size={11} />
                              {request.passenger.email}
                            </a>
                          )}
                          <p className="mt-0.5 text-xs text-zinc-600 tabular-nums">
                            Requesting {request.seats || 1}{" "}
                            {(request.seats || 1) > 1 ? "seats" : "seat"}
                          </p>
                        </div>
                      </div>

                      {request.status === "Pending" ? (
                        <div className="flex gap-2">
                          <button
                            type="button"
                            disabled={requestLoading}
                            onClick={() =>
                              handleRequestStatus(request._id, "Accepted")
                            }
                            className={getButtonClassName({
                              variant: "success",
                              size: "sm",
                            })}
                          >
                            <Check size={15} />
                            Accept
                          </button>

                          <button
                            type="button"
                            disabled={requestLoading}
                            onClick={() =>
                              handleRequestStatus(request._id, "Rejected")
                            }
                            className={getButtonClassName({
                              variant: "secondary",
                              size: "sm",
                            })}
                          >
                            <X size={15} />
                            Decline
                          </button>
                        </div>
                      ) : (
                        <span
                          className={`w-fit rounded-md px-2.5 py-1 text-xs font-semibold ${getStatusBadgeClasses(
                            request.status
                          )}`}
                        >
                          {request.status}
                        </span>
                      )}
                    </div>
                  </article>
                  );
                })}
              </div>
            )}
          </section>

          {/* Right: Trip Summary & Status Actions */}
          <aside className="lg:col-span-5">
            <div className="rounded-xl border border-stone-200 bg-white p-6">
              <div className="flex items-start justify-between gap-3 border-b border-stone-200 pb-4">
                <div>
                  <p className="text-xs font-medium uppercase tracking-wider text-zinc-500">
                    Trip Summary
                  </p>
                  <h2 className="mt-1 font-display text-lg font-bold text-zinc-900">
                    {ride.from} → {ride.to}
                  </h2>
                </div>
                <p className="font-display text-xl font-bold text-zinc-900 tabular-nums">
                  ${ride.price}
                </p>
              </div>

              <dl className="mt-4 space-y-3 text-sm">
                <div className="flex justify-between gap-4">
                  <dt className="text-zinc-500">Date</dt>
                  <dd className="font-medium text-zinc-900">
                    {formatDate(ride.date)}
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-zinc-500">Departure</dt>
                  <dd className="font-medium text-zinc-900 tabular-nums">
                    {formatTime(ride.departureTime)}
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-zinc-500">Seats remaining</dt>
                  <dd className="font-medium text-zinc-900 tabular-nums">
                    {ride.availableSeats}
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-zinc-500">Vehicle</dt>
                  <dd className="flex items-center gap-1.5 font-medium text-zinc-900">
                    <Car size={14} className="text-zinc-400" />
                    {ride.vehicle}
                  </dd>
                </div>
              </dl>

              <div className="mt-6 border-t border-stone-200 pt-5">
                {ride.status === "Published" ? (
                  <div className="space-y-2.5">
                    <button
                      type="button"
                      disabled={completeLoading || cancelLoading}
                      onClick={handleCompleteRide}
                      className={getButtonClassName({
                        variant: "success",
                        size: "md",
                        fullWidth: true,
                      })}
                    >
                      <CheckCircle2 size={16} />
                      {completeLoading
                        ? "Completing Ride..."
                        : "Mark Ride Completed"}
                    </button>

                    <button
                      type="button"
                      disabled={completeLoading || cancelLoading}
                      onClick={handleCancelRide}
                      className={getButtonClassName({
                        variant: "danger",
                        size: "md",
                        fullWidth: true,
                      })}
                    >
                      {cancelLoading ? "Cancelling Ride..." : "Cancel Ride"}
                    </button>
                  </div>
                ) : ride.status === "Completed" ? (
                  <div className="rounded-lg border border-pine/20 bg-pine-soft p-3.5 text-center text-sm font-semibold text-pine">
                    Ride completed
                  </div>
                ) : (
                  <div className="rounded-lg border border-red-200 bg-red-50 p-3.5 text-center text-sm font-semibold text-red-700">
                    Ride cancelled
                  </div>
                )}
              </div>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}

export default ManageRide;
