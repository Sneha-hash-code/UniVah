import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { getButtonClassName } from "../components/common/buttonStyles";
import heroCarpoolImg from "../assets/hero-carpool.jpg";

const principles = [
  {
    title: "Built for campus reality",
    description:
      "Getting from Ruston to Monroe Regional Airport, Shreveport, or home for the weekend is tough without a car. UniVah connects students already driving those exact routes.",
  },
  {
    title: "No hidden fees or surge pricing",
    description:
      "Drivers list a fair per-seat fuel contribution and riders pay directly in person upon arrival—keeping trips affordable for students on a budget.",
  },
  {
    title: "Transparent before you commit",
    description:
      "Every listing shows the driver's name, car model, departure time, and available seats before you send a request, and drivers approve each rider individually.",
  },
];

function About() {
  return (
    <div className="min-h-screen bg-paper">
      {/* Intro */}
      <section className="border-b border-stone-200 bg-white py-14 sm:py-20">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:items-center lg:px-8">
          <div className="lg:col-span-6">
            <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
              About UniVah
            </p>
            <h1 className="mt-2 font-display text-3xl font-bold leading-tight text-zinc-900 sm:text-5xl">
              Making student travel across North Louisiana simpler and shared.
            </h1>
            <p className="mt-5 text-base leading-7 text-zinc-600 sm:text-lg">
              Every week, hundreds of cars drive along the I-20 corridor between
              Ruston, Grambling, Monroe, and Shreveport with three empty seats.
              UniVah helps students fill those seats, split gas costs, and avoid
              expensive one-way rideshares.
            </p>

            <div className="mt-7 flex flex-wrap gap-3">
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
                to="/how-it-works"
                className={getButtonClassName({
                  variant: "secondary",
                  size: "md",
                })}
              >
                How It Works
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="overflow-hidden rounded-2xl border border-stone-200 bg-stone-100">
              <img
                src={heroCarpoolImg}
                alt="College students packing a car trunk together on campus"
                className="aspect-[16/10] w-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Practical Facts Strip */}
      <section className="border-b border-stone-200 bg-paper py-10">
        <div className="mx-auto grid max-w-7xl gap-6 px-4 sm:grid-cols-2 sm:px-6 lg:grid-cols-4 lg:px-8">
          <div>
            <p className="font-display text-2xl font-bold text-navy">
              Ruston &amp; I-20
            </p>
            <p className="mt-1 text-sm text-zinc-600">
              Connecting Louisiana Tech, Grambling, Monroe, and Shreveport
            </p>
          </div>
          <div>
            <p className="font-display text-2xl font-bold text-zinc-900">
              $0 Platform Fee
            </p>
            <p className="mt-1 text-sm text-zinc-600">
              Drivers keep 100% of the per-seat fuel contribution
            </p>
          </div>
          <div>
            <p className="font-display text-2xl font-bold text-zinc-900">
              Pay at Drop-Off
            </p>
            <p className="mt-1 text-sm text-zinc-600">
              Simple cash-on-arrival payment directly between riders and drivers
            </p>
          </div>
          <div>
            <p className="font-display text-2xl font-bold text-pine">
              Driver Approved
            </p>
            <p className="mt-1 text-sm text-zinc-600">
              Drivers review and confirm every passenger request
            </p>
          </div>
        </div>
      </section>

      {/* Core Principles */}
      <section className="bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
              Our Approach
            </p>
            <h2 className="mt-2 font-display text-2xl font-bold text-zinc-900 sm:text-3xl">
              Designed around how students actually travel
            </h2>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {principles.map((item) => (
              <div
                key={item.title}
                className="rounded-xl border border-stone-200 bg-paper p-6"
              >
                <h3 className="font-display text-lg font-bold text-zinc-900">
                  {item.title}
                </h3>
                <p className="mt-2.5 text-sm leading-6 text-zinc-600">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

export default About;
