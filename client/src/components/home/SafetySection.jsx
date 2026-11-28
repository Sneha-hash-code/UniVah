import campusRoadImg from "../../assets/campus-road.jpg";

const safetyPractices = [
  {
    label: "Driver approval required",
    detail: "Drivers review and approve every passenger request before sharing seats.",
  },
  {
    label: "Clear trip & vehicle info",
    detail: "Vehicle make, model, departure time, and seat count are listed upfront.",
  },
  {
    label: "Transparent in-person payment",
    detail: "No online card fees or hidden platform charges—pay the agreed amount at drop-off.",
  },
  {
    label: "Manageable trip status",
    detail: "Drivers can track confirmed riders and mark trips completed or cancelled anytime.",
  },
];

function SafetySection() {
  return (
    <section className="border-t border-stone-200 bg-navy py-16 text-white sm:py-20">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:items-center lg:px-8">
        <div className="lg:col-span-6">
          <p className="text-xs font-semibold uppercase tracking-wider text-stone-300">
            Community Standards
          </p>

          <h2 className="mt-2 font-display text-3xl font-bold text-white sm:text-4xl">
            Travel with clarity before you get in the car.
          </h2>

          <p className="mt-4 max-w-xl text-base leading-7 text-stone-200">
            UniVah keeps every ride straightforward so drivers and passengers
            know who they are traveling with, what vehicle to look for, and what
            the trip costs.
          </p>

          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            {safetyPractices.map((item) => (
              <div
                key={item.label}
                className="rounded-xl border border-white/15 bg-white/5 p-4"
              >
                <p className="text-sm font-semibold text-white">{item.label}</p>
                <p className="mt-1 text-xs leading-5 text-stone-300">
                  {item.detail}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="overflow-hidden rounded-2xl border border-white/15">
            <img
              src={campusRoadImg}
              alt="Tree-lined highway between North Louisiana campuses in morning sunlight"
              className="aspect-[16/10] w-full object-cover"
            />
          </div>
        </div>
      </div>
    </section>
  );
}

export default SafetySection;
