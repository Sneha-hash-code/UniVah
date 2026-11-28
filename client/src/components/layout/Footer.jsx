import { Link } from "react-router-dom";

function Footer() {
  return (
    <footer className="mt-auto border-t border-stone-200 bg-white">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-12">
          <div className="md:col-span-5">
            <Link to="/" className="font-display text-xl font-bold text-navy">
              UniVah
            </Link>
            <p className="mt-2.5 max-w-sm text-sm leading-6 text-zinc-600">
              Student-to-student ride sharing across Ruston, Grambling, Monroe,
              and the I-20 corridor. Share empty seats, split fuel costs, and
              travel together.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 md:col-span-7">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                Rides
              </p>
              <ul className="mt-3 space-y-2.5 text-sm text-zinc-600">
                <li>
                  <Link
                    to="/find-ride"
                    className="transition-colors hover:text-navy"
                  >
                    Find a Ride
                  </Link>
                </li>
                <li>
                  <Link
                    to="/offer-ride"
                    className="transition-colors hover:text-navy"
                  >
                    Offer a Ride
                  </Link>
                </li>
                <li>
                  <Link
                    to="/my-rides"
                    className="transition-colors hover:text-navy"
                  >
                    My Rides
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                Platform
              </p>
              <ul className="mt-3 space-y-2.5 text-sm text-zinc-600">
                <li>
                  <Link
                    to="/how-it-works"
                    className="transition-colors hover:text-navy"
                  >
                    How It Works
                  </Link>
                </li>
                <li>
                  <Link
                    to="/about"
                    className="transition-colors hover:text-navy"
                  >
                    About UniVah
                  </Link>
                </li>
                <li>
                  <Link
                    to="/profile"
                    className="transition-colors hover:text-navy"
                  >
                    Student Profile
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                Corridor
              </p>
              <ul className="mt-3 space-y-2 text-sm text-zinc-500">
                <li>Ruston &amp; Tech Campus</li>
                <li>Grambling, LA</li>
                <li>Monroe &amp; West Monroe</li>
                <li>Shreveport, LA</li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-stone-200 pt-6 text-xs text-zinc-500 sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} UniVah. Built for the Ruston student community.</p>
          <p>Direct student carpooling • Pay driver upon arrival</p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
