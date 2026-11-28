import studentDriverImg from "../../assets/student-driver.jpg";

const highlights = [
  {
    title: "Built for campus schedules",
    description:
      "Whether you are heading home for the weekend, catching a ride to Monroe Regional Airport, or commuting between Tech and Grambling, rides match real student schedules.",
  },
  {
    title: "Fair fuel-cost sharing",
    description:
      "Drivers set a clear per-seat contribution upfront with zero platform markups or surge pricing. Riders pay the driver directly when the trip finishes.",
  },
  {
    title: "Details visible before you request",
    description:
      "Review the driver's name, car model, departure time, and remaining seats before sending a seat request.",
  },
];

function WhyUniVah() {
  return (
    <section className="border-t border-stone-200 bg-white py-16 sm:py-24">
      <div className="mx-auto grid max-w-7xl gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:items-center lg:px-8">
        <div className="lg:col-span-6">
          <div className="overflow-hidden rounded-2xl border border-stone-200 bg-stone-100">
            <img
              src={studentDriverImg}
              alt="Student driver standing beside a compact hatchback on a tree-lined campus street"
              className="aspect-[4/3] w-full object-cover"
            />
          </div>
          <p className="mt-3 text-xs text-zinc-500">
            Students share empty seats on trips they are already making along I-20.
          </p>
        </div>

        <div className="lg:col-span-6 lg:pl-6">
          <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
            Why students use UniVah
          </p>

          <h2 className="mt-2 font-display text-3xl font-bold text-zinc-900 sm:text-4xl">
            Practical regional travel without relying on expensive rideshares.
          </h2>

          <div className="mt-8 divide-y divide-stone-200 border-t border-stone-200">
            {highlights.map((item) => (
              <div key={item.title} className="py-5">
                <h3 className="font-display text-base font-bold text-zinc-900">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-sm leading-6 text-zinc-600">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export default WhyUniVah;
