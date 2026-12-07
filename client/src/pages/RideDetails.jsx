import { useEffect, useState } from "react";
import {
  AlertTriangle,
  ArrowLeft,
  Car,
  CheckCircle2,
  Mail,
  ShieldCheck,
  X,
} from "lucide-react";
import { Link, useParams } from "react-router-dom";

import { useRide } from "../context/RideContext";
import { useAuth } from "../context/AuthContext";
import { API_URL } from "../config/api";
import RideMap from "../components/rides/RideMap";
import UserAvatar from "../components/common/UserAvatar";
import { getButtonClassName } from "../components/common/buttonStyles";
import { coordsObjectToTuple } from "../utils/geocoding";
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
  if (status === "Completed") {
    return "bg-pine-soft text-pine border border-pine/20";
  }
  if (status === "Cancelled") {
    return "bg-red-50 text-red-700 border border-red-200";
  }
  return "bg-navy-soft text-navy border border-navy/15";
}

function RideDetails() {
  const { id } = useParams();
  const { user } = useAuth();
  const { requestRide, loading: requestLoading } = useRide();

  const [ride, setRide] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [showRequestModal, setShowRequestModal] = useState(false);
  const [requestSent, setRequestSent] = useState(false);
  const [requestError, setRequestError] = useState("");

  const [showCancelModal, setShowCancelModal] = useState(false);
  const [cancelLoading, setCancelLoading] = useState(false);
  const [actionError, setActionError] = useState("");
  const [actionSuccess, setActionSuccess] = useState("");

  useEffect(() => {
    const fetchRide = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(`${API_URL}/api/rides/${id}`);
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Ride not found");
        }

        setRide(data.ride);
      } catch (err) {
        console.error("Fetch ride error:", err);
        setError(err.message || "Unable to load ride details");
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchRide();
    }
  }, [id]);

  const isDriver = Boolean(
    user &&
      ride?.driver &&
      (user._id === ride.driver?._id ||
        user._id === ride.driver ||
        user.id === ride.driver?._id ||
        user.id === ride.driver)
  );

  const handleRequestRide = async () => {
    try {
      setRequestError("");
      await requestRide(ride);
      setRequestSent(true);
    } catch (err) {
      console.error("Ride request error:", err);
      setRequestError(err.message || "Unable to send ride request");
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

      const response = await fetch(`${API_URL}/api/rides/${id}/status`, {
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
      setShowCancelModal(false);
    } catch (err) {
      console.error("Cancel ride error:", err);
      setActionError(err.message || "Failed to cancel ride.");
    } finally {
      setCancelLoading(false);
    }
  };

  if (loading) {
    return (
      <main className="flex min-h-[75vh] items-center justify-center bg-paper px-4">
        <div className="text-center">
          <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-stone-300 border-t-navy" />
          <p className="mt-3 text-sm font-medium text-zinc-600">
            Loading ride details...
          </p>
        </div>
      </main>
    );
  }

  if (error) {
    return (
      <main className="flex min-h-[75vh] items-center justify-center bg-paper px-4">
        <div className="w-full max-w-md rounded-xl border border-stone-200 bg-white p-8 text-center">
          <h1 className="font-display text-2xl font-bold text-zinc-900">
            Ride not found
          </h1>
          <p className="mt-2 text-sm leading-6 text-zinc-600">{error}</p>
          <Link
            to="/find-ride"
            className={getButtonClassName({
              variant: "primary",
              size: "md",
              className: "mt-6",
            })}
          >
            Back to Find a Ride
          </Link>
        </div>
      </main>
    );
  }

  if (!ride) return null;

  const driverName = ride.driver?.name || "Student Driver";
  const driverVerification = getVerificationSummary(ride.driver);
  const formattedDate = ride.date
    ? new Date(ride.date).toLocaleDateString("en-US", {
        weekday: "short",
        month: "short",
        day: "numeric",
        year: "numeric",
      })
    : "Date unavailable";
  const formattedTime = formatTime(ride.departureTime);

  return (
    <main className="min-h-screen bg-paper px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
      <div className="mx-auto max-w-6xl">
        <Link
          to={isDriver ? "/my-rides" : "/find-ride"}
          className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-zinc-600 transition-colors hover:text-navy"
        >
          <ArrowLeft size={16} />
          {isDriver ? "Back to My Rides" : "Back to Find a Ride"}
        </Link>

        {actionError && (
          <div className="mb-6 flex items-center justify-between rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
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
          <div className="mb-6 flex items-center justify-between rounded-xl border border-pine/25 bg-pine-soft px-4 py-3 text-sm text-pine">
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

        <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
          {/* Left Column: Route, Map, Driver & Vehicle */}
          <div className="space-y-6 lg:col-span-7">
            {/* Route Header Card */}
            <section className="rounded-xl border border-stone-200 bg-white p-6 sm:p-7">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2 text-sm text-zinc-600 tabular-nums">
                  <span className="font-semibold text-zinc-900">
                    {formattedDate}
                  </span>
                  <span className="text-zinc-300">•</span>
                  <span>{formattedTime}</span>
                </div>

                <span
                  className={`rounded-md px-2.5 py-1 text-xs font-semibold ${getStatusBadgeClasses(
                    ride.status
                  )}`}
                >
                  {ride.status || "Published"}
                </span>
              </div>

              <div className="mt-6 flex items-stretch gap-3.5">
                <div className="flex flex-col items-center py-1.5">
                  <span className="h-3 w-3 rounded-full border-2 border-navy bg-white" />
                  <span className="my-1.5 w-px flex-1 bg-stone-300" />
                  <span className="h-3 w-3 rounded-xs bg-pine" />
                </div>

                <div className="space-y-5">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                      Pickup
                    </p>
                    <h1 className="mt-0.5 font-display text-xl font-bold text-zinc-900 sm:text-2xl">
                      {ride.from}
                    </h1>
                  </div>

                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                      Destination
                    </p>
                    <p className="mt-0.5 font-display text-xl font-bold text-zinc-900 sm:text-2xl">
                      {ride.to}
                    </p>
                  </div>
                </div>
              </div>
            </section>

            {/* Route Map */}
            <section className="rounded-xl border border-stone-200 bg-white p-5 sm:p-6">
              <h2 className="font-display text-base font-bold text-zinc-900">
                Route Preview
              </h2>
              <p className="mt-1 mb-4 text-xs text-zinc-500">
                Corridor between {ride.from} and {ride.to}
              </p>

              <RideMap
                pickup={ride.from}
                destination={ride.to}
                pickupCoords={coordsObjectToTuple(ride.fromCoordinates)}
                destinationCoords={coordsObjectToTuple(ride.toCoordinates)}
                heightClass="h-72"
              />
            </section>

            {/* Driver & Trip Notes */}
            <section className="rounded-xl border border-stone-200 bg-white p-6 sm:p-7">
              <h2 className="font-display text-base font-bold text-zinc-900">
                Driver &amp; Vehicle
              </h2>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-4 rounded-lg border border-stone-200 bg-paper p-4">
                <div className="flex items-center gap-3.5">
                  <UserAvatar
                    src={ride.driver?.avatar}
                    name={driverName}
                    size="lg"
                  />

                  <div>
                    <p className="font-display text-base font-bold text-zinc-900">
                      {driverName} {isDriver && "(You)"}
                    </p>
                    <p className="mt-0.5 flex items-center gap-1.5 text-xs text-zinc-600">
                      <ShieldCheck
                        size={13}
                        className={
                          driverVerification.isVerified
                            ? "text-pine"
                            : "text-navy"
                        }
                      />
                      {driverVerification.badgeLabel || "UniVah community member"}
                    </p>
                  </div>
                </div>

                {!isDriver && ride.driver?.email && (
                  <a
                    href={`mailto:${ride.driver.email}`}
                    className={getButtonClassName({
                      variant: "secondary",
                      size: "sm",
                    })}
                  >
                    <Mail size={14} />
                    Email Driver
                  </a>
                )}
              </div>

              <div className="mt-5 grid gap-4 border-t border-stone-100 pt-5 sm:grid-cols-2">
                <div>
                  <p className="text-xs font-medium text-zinc-500">Vehicle</p>
                  <p className="mt-1 flex items-center gap-2 text-sm font-semibold text-zinc-900">
                    <Car size={15} className="text-zinc-400" />
                    {ride.vehicle}
                  </p>
                </div>

                <div>
                  <p className="text-xs font-medium text-zinc-500">
                    Seats Remaining
                  </p>
                  <p className="mt-1 text-sm font-semibold text-zinc-900 tabular-nums">
                    {ride.availableSeats}{" "}
                    {ride.availableSeats === 1 ? "seat" : "seats"} available
                  </p>
                </div>
              </div>

              <div className="mt-5 border-t border-stone-100 pt-5">
                <p className="text-xs font-medium text-zinc-500">
                  Driver Notes
                </p>
                <p className="mt-1.5 text-sm leading-6 text-zinc-700">
                  {ride.description ||
                    "No extra pickup notes provided by the driver."}
                </p>
              </div>
            </section>
          </div>

          {/* Right Column: Sticky Price & Action Card */}
          <aside className="lg:sticky lg:top-28 lg:col-span-5">
            <div className="rounded-xl border border-stone-200 bg-white p-6">
              <div className="flex items-baseline justify-between border-b border-stone-200 pb-5">
                <div>
                  <p className="text-xs font-medium uppercase tracking-wider text-zinc-500">
                    Contribution
                  </p>
                  <p className="mt-1 font-display text-3xl font-bold text-zinc-900 tabular-nums">
                    ${ride.price}
                    <span className="ml-1.5 text-sm font-normal text-zinc-500">
                      per seat
                    </span>
                  </p>
                </div>

                <span
                  className={`rounded-md px-2.5 py-1 text-xs font-semibold tabular-nums ${
                    ride.availableSeats > 0
                      ? "bg-pine-soft text-pine"
                      : "bg-stone-100 text-zinc-500"
                  }`}
                >
                  {ride.availableSeats > 0
                    ? `${ride.availableSeats} open`
                    : "Full"}
                </span>
              </div>

              <dl className="mt-5 space-y-3 text-sm">
                <div className="flex justify-between gap-4">
                  <dt className="text-zinc-500">Date</dt>
                  <dd className="font-medium text-zinc-900">{formattedDate}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-zinc-500">Departure</dt>
                  <dd className="font-medium text-zinc-900 tabular-nums">
                    {formattedTime}
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-zinc-500">Payment</dt>
                  <dd className="font-medium text-zinc-900">
                    Cash / In-person at arrival
                  </dd>
                </div>
              </dl>

              <div className="mt-6 border-t border-stone-200 pt-5">
                {isDriver ? (
                  ride.status === "Published" ? (
                    <div className="space-y-2.5">
                      <Link
                        to={`/manage-ride/${ride._id}`}
                        className={getButtonClassName({
                          variant: "primary",
                          size: "lg",
                          fullWidth: true,
                        })}
                      >
                        Manage Passenger Requests
                      </Link>

                      <button
                        type="button"
                        onClick={() => setShowCancelModal(true)}
                        disabled={cancelLoading}
                        className={getButtonClassName({
                          variant: "danger",
                          size: "md",
                          fullWidth: true,
                        })}
                      >
                        {cancelLoading ? "Cancelling..." : "Cancel This Ride"}
                      </button>
                    </div>
                  ) : ride.status === "Cancelled" ? (
                    <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-center">
                      <p className="text-sm font-semibold text-red-800">
                        This ride has been cancelled
                      </p>
                      <p className="mt-1 text-xs text-red-700">
                        No new passengers can join this trip.
                      </p>
                    </div>
                  ) : (
                    <div className="rounded-lg border border-pine/20 bg-pine-soft p-4 text-center">
                      <p className="text-sm font-semibold text-pine">
                        This ride is marked as completed
                      </p>
                    </div>
                  )
                ) : ride.status === "Published" ? (
                  <div>
                    <button
                      type="button"
                      onClick={() => {
                        setRequestError("");
                        setRequestSent(false);
                        setShowRequestModal(true);
                      }}
                      disabled={ride.availableSeats <= 0}
                      className={getButtonClassName({
                        variant: "primary",
                        size: "lg",
                        fullWidth: true,
                      })}
                    >
                      {ride.availableSeats > 0
                        ? "Request to Join Ride"
                        : "No Seats Available"}
                    </button>
                    <p className="mt-2.5 text-center text-xs text-zinc-500">
                      Your request goes directly to {driverName} for approval.
                    </p>
                  </div>
                ) : ride.status === "Cancelled" ? (
                  <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-center">
                    <p className="text-sm font-semibold text-red-800">
                      Cancelled by driver
                    </p>
                    <p className="mt-1 text-xs text-red-700">
                      Seat requests are closed for this trip.
                    </p>
                  </div>
                ) : (
                  <div className="rounded-lg border border-pine/20 bg-pine-soft p-4 text-center">
                    <p className="text-sm font-semibold text-pine">
                      This ride has already been completed
                    </p>
                  </div>
                )}
              </div>
            </div>
          </aside>
        </div>
      </div>

      {/* Cancel Confirmation Modal */}
      {showCancelModal && (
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
              <span className="font-semibold text-zinc-900">{ride.from}</span>{" "}
              to <span className="font-semibold text-zinc-900">{ride.to}</span>
              ? This action cannot be undone.
            </p>

            {actionError && (
              <div className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                {actionError}
              </div>
            )}

            <div className="mt-6 flex gap-3">
              <button
                type="button"
                onClick={() => {
                  setShowCancelModal(false);
                  setActionError("");
                }}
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

      {/* Request Modal */}
      {showRequestModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/50 px-4">
          <div className="w-full max-w-md rounded-xl border border-stone-200 bg-white p-6 shadow-xl">
            {!requestSent ? (
              <>
                <h2 className="font-display text-xl font-bold text-zinc-900">
                  Confirm seat request
                </h2>

                <p className="mt-1.5 text-sm text-zinc-600">
                  Your request will be sent to{" "}
                  <span className="font-semibold text-zinc-900">
                    {driverName}
                  </span>
                  .
                </p>

                <div className="mt-5 rounded-lg border border-stone-200 bg-paper p-4 text-sm">
                  <p className="font-display font-bold text-zinc-900">
                    {ride.from} → {ride.to}
                  </p>
                  <p className="mt-1 text-zinc-600 tabular-nums">
                    {formattedDate} • {formattedTime}
                  </p>
                  <p className="mt-2 font-semibold text-zinc-900 tabular-nums">
                    ${ride.price} per seat (pay in person)
                  </p>
                </div>

                {requestError && (
                  <div className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm font-medium text-red-700">
                    {requestError}
                  </div>
                )}

                <div className="mt-6 flex gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setShowRequestModal(false);
                      setRequestError("");
                    }}
                    disabled={requestLoading}
                    className={getButtonClassName({
                      variant: "secondary",
                      size: "md",
                      className: "flex-1",
                    })}
                  >
                    Cancel
                  </button>

                  <button
                    type="button"
                    onClick={handleRequestRide}
                    disabled={requestLoading}
                    className={getButtonClassName({
                      variant: "primary",
                      size: "md",
                      className: "flex-1",
                    })}
                  >
                    {requestLoading ? "Sending..." : "Send Request"}
                  </button>
                </div>
              </>
            ) : (
              <div>
                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-pine-soft text-pine">
                  <CheckCircle2 size={22} />
                </div>

                <h2 className="mt-4 font-display text-xl font-bold text-zinc-900">
                  Request sent
                </h2>

                <p className="mt-2 text-sm leading-6 text-zinc-600">
                  {driverName} will review your request. You can check your
                  request status anytime in{" "}
                  <span className="font-medium text-zinc-900">My Rides</span>.
                </p>

                <div className="mt-4 rounded-lg border border-stone-200 bg-paper p-3.5 text-sm">
                  <p className="font-medium text-zinc-900">
                    Status: Pending driver approval
                  </p>
                  <p className="mt-0.5 text-xs text-zinc-600">
                    Payment: ${ride.price} in person upon arrival
                  </p>
                </div>

                <div className="mt-6 flex gap-3">
                  <Link
                    to="/my-rides"
                    className={getButtonClassName({
                      variant: "primary",
                      size: "md",
                      className: "flex-1",
                    })}
                  >
                    View My Rides
                  </Link>
                  <Link
                    to="/find-ride"
                    className={getButtonClassName({
                      variant: "secondary",
                      size: "md",
                      className: "flex-1",
                    })}
                  >
                    Back to Search
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </main>
  );
}

export default RideDetails;
