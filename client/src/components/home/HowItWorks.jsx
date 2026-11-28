const steps = [
  {
    number: "01",
    title: "Search your route",
    description:
      "Pick your departure city, destination, and travel date to see upcoming student trips with open seats.",
  },
  {
    number: "02",
    title: "Request a seat",
    description:
      "Check the car details, departure time, and per-seat price, then send a request directly to the driver.",
  },
  {
    number: "03",
    title: "Meet up and split the trip",
    description:
      "Once the driver accepts, coordinate your campus pickup spot and pay in person when you arrive.",
  },
];

function HowItWorks() {
  return (
    <section className="border-t border-stone-200 bg-paper py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
            How it works
          </p>
          <h2 className="mt-2 font-display text-2xl font-bold text-zinc-900 sm:text-3xl">
            From search to pickup in three steps
          </h2>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {steps.map((step) => (
            <div
              key={step.number}
              className="rounded-xl border border-stone-200 bg-white p-6"
            >
              <span className="font-display text-sm font-bold text-navy tabular-nums">
                Step {step.number}
              </span>

              <h3 className="mt-3 font-display text-lg font-bold text-zinc-900">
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
  );
}

export default HowItWorks;
