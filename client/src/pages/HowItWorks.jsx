import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { getButtonClassName } from "../components/common/buttonStyles";
import studentDriverImg from "../assets/student-driver.jpg";

const riderSteps = [
  {
    number: "01",
    title: "Search your corridor",
    description:
      "Enter your pickup city, destination, and date to browse trips posted by students driving that route.",
  },
  {
    number: "02",
    title: "Compare trip details",
    description:
      "Check departure times, open seat counts, vehicle info, and the per-seat fuel contribution upfront.",
  },
  {
    number: "03",
    title: "Send a seat request",
    description:
      "Request to join with one click. The driver reviews your request and confirms directly.",
  },
  {
    number: "04",
    title: "Meet and pay in person",
    description:
      "Meet at your agreed campus pickup spot and pay the driver in cash when your trip wraps up.",
  },
];

const driverSteps = [
  {
    number: "01",
    title: "Post your upcoming drive",
    description:
      "List where you are leaving from, where you are headed, your departure time, and open seats.",
  },
  {
    number: "02",
    title: "Set a fair contribution",
    description:
      "Choose a per-seat price that helps offset gas for your trip without platform markups.",
  },
  {
    number: "03",
    title: "Approve passengers",
    description:
      "Review requests in Manage Ride and accept riders whose pickup fits your schedule.",
  },
  {
    number: "04",
    title: "Complete the trip",
    description:
      "Pick up your passengers, share the drive, and mark the ride completed once you arrive.",
  },
];

function HowItWorks() {
  return (
    <div className="min-h-screen bg-paper">
      {/* Header */}
      <section className="border-b border-stone-200 bg-white py-14 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
              How UniVah Works
            </p>
            <h1 className="mt-2 font-display text-3xl font-bold text-zinc-900 sm:text-5xl">
              Simple carpooling between students heading the same way.
            </h1>
            <p className="mt-4 text-base leading-7 text-zinc-600 sm:text-lg">
              No surge pricing, no complicated fees. Drivers list empty seats on
              trips they are already taking, and riders split the cost directly.
            </p>
          </div>
        </div>
      </section>

      {/* For Passengers */}
      <section className="py-14 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 border-b border-stone-200 pb-5 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
                For Passengers
              </p>
              <h2 className="mt-1 font-display text-2xl font-bold text-zinc-900">
                Booking a seat
              </h2>
            </div>

            <Link
              to="/find-ride"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-navy hover:text-navy-hover"
            >
              Browse available rides
              <ArrowRight size={15} />
            </Link>
          </div>

          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {riderSteps.map((step) => (
              <div
                key={step.number}
                className="rounded-xl border border-stone-200 bg-white p-6"
              >
                <span className="font-display text-sm font-bold text-navy tabular-nums">
                  {step.number}
                </span>
                <h3 className="mt-3 font-display text-base font-bold text-zinc-900">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-6 text-zinc-600">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* For Drivers */}
      <section className="border-t border-stone-200 bg-white py-14 sm:py-20">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:items-center lg:px-8">
          <div className="lg:col-span-5">
            <div className="overflow-hidden rounded-2xl border border-stone-200 bg-stone-100">
              <img
                src={studentDriverImg}
                alt="Student driver standing beside a hatchback on campus"
                className="aspect-[4/3] w-full object-cover"
              />
            </div>

            <div className="mt-6">
              <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
                For Drivers
              </p>
              <h2 className="mt-1.5 font-display text-2xl font-bold text-zinc-900 sm:text-3xl">
                Offset gas on trips you are already making
              </h2>
              <p className="mt-3 text-sm leading-6 text-zinc-600">
                Driving to Monroe, Shreveport, or back home for the weekend?
                Publish your extra seats in under a minute and approve only the
                requests you want.
              </p>
              <Link
                to="/offer-ride"
                className={getButtonClassName({
                  variant: "primary",
                  size: "md",
                  className: "mt-5",
                })}
              >
                Offer a Ride
                <ArrowRight size={16} />
              </Link>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
            {driverSteps.map((step) => (
              <div
                key={step.number}
                className="rounded-xl border border-stone-200 bg-paper p-5"
              >
                <span className="font-display text-xs font-bold text-pine tabular-nums">
                  STEP {step.number}
                </span>
                <h3 className="mt-2 font-display text-base font-bold text-zinc-900">
                  {step.title}
                </h3>
                <p className="mt-1.5 text-sm leading-6 text-zinc-600">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="border-t border-stone-200 bg-paper py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-start justify-between gap-6 rounded-xl border border-stone-200 bg-white p-8 lg:flex-row lg:items-center">
            <div>
              <h2 className="font-display text-2xl font-bold text-zinc-900">
                Ready for your next trip?
              </h2>
              <p className="mt-1.5 text-sm text-zinc-600">
                Search upcoming departures or post open seats in your car.
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <Link
                to="/find-ride"
                className={getButtonClassName({
                  variant: "primary",
                  size: "md",
                })}
              >
                Find a Ride
                <ArrowRight size={16} />
              </Link>
              <Link
                to="/offer-ride"
                className={getButtonClassName({
                  variant: "secondary",
                  size: "md",
                })}
              >
                Offer a Ride
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export default HowItWorks;
