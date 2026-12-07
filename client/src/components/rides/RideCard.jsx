import { ArrowRight, Car, ShieldCheck } from "lucide-react";
import { useNavigate } from "react-router-dom";
import UserAvatar from "../common/UserAvatar";
import { getButtonClassName } from "../common/buttonStyles";
import { getVerificationSummary } from "../../utils/verification";

function RideCard({ ride, matchNote = "" }) {
  const navigate = useNavigate();

  const driverName = ride?.driver?.name || "Student Driver";
  const seats = Number(ride?.availableSeats ?? 0);
  const verificationInfo = getVerificationSummary(ride?.driver);

  return (
    <article
      onClick={() => navigate(`/ride/${ride._id || ride.id}`)}
      className="group cursor-pointer rounded-xl border border-stone-200 bg-white p-5 transition-colors duration-150 hover:border-navy/40"
    >
      {/* Top row: Date/time + Price */}
      <div className="flex items-start justify-between gap-4">
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm">
          <span className="font-semibold text-zinc-900 tabular-nums">
            {ride.departureTime}
          </span>
          <span className="text-zinc-300">•</span>
          <span className="text-zinc-600">{ride.date}</span>
          {matchNote && (
            <span className="rounded bg-stone-100 px-2 py-0.5 text-[11px] font-medium text-zinc-600">
              {matchNote}
            </span>
          )}
        </div>

        <div className="text-right">
          <span className="font-display text-xl font-bold text-zinc-900 tabular-nums">
            ${ride.price}
          </span>
          <span className="ml-1 text-xs text-zinc-500">/ seat</span>
        </div>
      </div>

      {/* Route timeline */}
      <div className="mt-4 flex items-stretch gap-3">
        <div className="flex flex-col items-center py-1">
          <span className="h-2.5 w-2.5 rounded-full border-2 border-navy bg-white" />
          <span className="my-1 w-px flex-1 bg-stone-300" />
          <span className="h-2.5 w-2.5 rounded-xs bg-pine" />
        </div>

        <div className="min-w-0 flex-1 space-y-2.5">
          <div>
            <p className="truncate font-display text-base font-semibold text-zinc-900">
              {ride.from}
            </p>
          </div>
          <div>
            <p className="truncate font-display text-base font-semibold text-zinc-900">
              {ride.to}
            </p>
          </div>
        </div>

        <div className="self-center">
          <span
            className={`inline-flex items-center rounded-md px-2.5 py-1 text-xs font-medium tabular-nums ${
              seats > 0
                ? "bg-pine-soft text-pine"
                : "bg-stone-100 text-zinc-500"
            }`}
          >
            {seats > 0
              ? `${seats} ${seats === 1 ? "seat" : "seats"} left`
              : "Full"}
          </span>
        </div>
      </div>

      {/* Footer: Driver + Vehicle + Action */}
      <div className="mt-5 flex items-center justify-between gap-3 border-t border-stone-100 pt-4">
        <div className="flex min-w-0 items-center gap-3">
          <UserAvatar
            src={ride?.driver?.avatar}
            name={driverName}
            size="sm"
            variant="soft"
          />

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5">
              <p className="truncate text-sm font-semibold text-zinc-900">
                {driverName}
              </p>
              {verificationInfo.badgeLabel && (
                <span
                  className={`inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[10px] font-semibold ${
                    verificationInfo.isVerified
                      ? "bg-pine-soft text-pine"
                      : "bg-navy-soft text-navy"
                  }`}
                >
                  <ShieldCheck size={10} />
                  {verificationInfo.badgeLabel}
                </span>
              )}
            </div>
            {ride.vehicle ? (
              <p className="flex items-center gap-1.5 truncate text-xs text-zinc-500">
                <Car size={12} className="shrink-0 text-zinc-400" />
                <span className="truncate">{ride.vehicle}</span>
              </p>
            ) : (
              <p className="text-xs text-zinc-500">UniVah student driver</p>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            navigate(`/ride/${ride._id || ride.id}`);
          }}
          className={getButtonClassName({
            variant: "secondary",
            size: "sm",
            className: "shrink-0 group-hover:border-navy group-hover:text-navy",
          })}
        >
          View Ride
          <ArrowRight size={14} />
        </button>
      </div>
    </article>
  );
}

export default RideCard;
