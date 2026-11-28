import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { getButtonClassName } from "../common/buttonStyles";

function CTA() {
  return (
    <section className="bg-white py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-6 rounded-2xl border border-stone-200 bg-paper p-8 sm:p-12 lg:flex-row lg:items-center">
          <div className="max-w-xl">
            <h2 className="font-display text-2xl font-bold text-zinc-900 sm:text-3xl">
              Heading out of Ruston this week?
            </h2>
            <p className="mt-2.5 text-base leading-7 text-zinc-600">
              Check open seats posted by fellow students or list empty seats on
              your next drive.
            </p>
          </div>

          <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
            <Link
              to="/find-ride"
              className={getButtonClassName({ variant: "primary", size: "lg" })}
            >
              Find a Ride
              <ArrowRight size={17} />
            </Link>

            <Link
              to="/offer-ride"
              className={getButtonClassName({
                variant: "secondary",
                size: "lg",
              })}
            >
              Offer a Ride
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

export default CTA;
