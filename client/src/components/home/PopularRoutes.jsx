import { ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";

const routes = [
  {
    from: "Ruston, LA",
    to: "Monroe, LA",
    corridor: "I-20 East",
    time: "~35 min",
  },
  {
    from: "Ruston, LA",
    to: "Grambling, LA",
    corridor: "Hwy 149 / I-20",
    time: "~15 min",
  },
  {
    from: "Ruston, LA",
    to: "West Monroe, LA",
    corridor: "I-20 East",
    time: "~30 min",
  },
  {
    from: "Ruston, LA",
    to: "Shreveport, LA",
    corridor: "I-20 West",
    time: "~1 hr 10 min",
  },
];

function PopularRoutes() {
  const navigate = useNavigate();

  const handleRouteClick = (from, to) => {
    navigate("/find-ride", { state: { from, to, seats: "1" } });
  };

  return (
    <section className="bg-paper py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 border-b border-stone-200 pb-6 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
              Frequent Corridors
            </p>
            <h2 className="mt-1.5 font-display text-2xl font-bold text-zinc-900 sm:text-3xl">
              Common student routes from Ruston
            </h2>
          </div>

          <button
            type="button"
            onClick={() => navigate("/find-ride")}
            className="inline-flex items-center gap-1.5 self-start text-sm font-semibold text-navy transition-colors hover:text-navy-hover sm:self-auto"
          >
            Browse all available rides
            <ArrowRight size={15} />
          </button>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {routes.map((route) => (
            <button
              key={`${route.from}-${route.to}`}
              type="button"
              onClick={() => handleRouteClick(route.from, route.to)}
              className="group flex flex-col justify-between rounded-xl border border-stone-200 bg-white p-5 text-left transition-colors duration-150 hover:border-navy/50"
            >
              <div>
                <div className="flex items-center justify-between text-xs text-zinc-500">
                  <span>{route.corridor}</span>
                  <span className="tabular-nums font-medium">{route.time}</span>
                </div>

                <div className="mt-4 flex items-center gap-2.5">
                  <div className="flex flex-col items-center py-0.5">
                    <span className="h-2 w-2 rounded-full border-2 border-navy bg-white" />
                    <span className="my-1 h-4 w-px bg-stone-300" />
                    <span className="h-2 w-2 rounded-xs bg-pine" />
                  </div>
                  <div className="min-w-0 space-y-1.5">
                    <p className="truncate text-sm font-medium text-zinc-600">
                      {route.from}
                    </p>
                    <p className="truncate font-display text-base font-bold text-zinc-900">
                      {route.to}
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-stone-100 pt-3 text-xs font-semibold text-navy">
                <span>Check rides</span>
                <ArrowRight
                  size={14}
                  className="transition-transform duration-150 group-hover:translate-x-0.5"
                />
              </div>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

export default PopularRoutes;
