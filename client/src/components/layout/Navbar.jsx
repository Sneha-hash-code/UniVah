import { useState, useRef, useEffect } from "react";
import { Menu, X, User, LogOut, ChevronDown, Calendar, Plus } from "lucide-react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import UserAvatar from "../common/UserAvatar";
import { getButtonClassName } from "../common/buttonStyles";
import { getVerificationSummary } from "../../utils/verification";

function BrandMark() {
  return (
    <svg
      width="30"
      height="30"
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      <rect width="32" height="32" rx="8" fill="#1B365D" />
      <path
        d="M9.5 11.5v6.25a6.5 6.5 0 0 0 13 0V11.5"
        stroke="#FFFFFF"
        strokeWidth="2.75"
        strokeLinecap="round"
      />
      <circle cx="9.5" cy="9.5" r="2" fill="#EAB308" />
      <circle cx="22.5" cy="9.5" r="2" fill="#34D399" />
    </svg>
  );
}

const navLinks = [
  { to: "/", label: "Home" },
  { to: "/find-ride", label: "Find a Ride" },
  { to: "/how-it-works", label: "How It Works" },
  { to: "/about", label: "About" },
];

function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const [openMenuPath, setOpenMenuPath] = useState(null);
  const [openProfilePath, setOpenProfilePath] = useState(null);
  const profileDropdownRef = useRef(null);
  const navigate = useNavigate();
  const location = useLocation();

  const isOpen = openMenuPath === location.pathname;
  const isProfileOpen = openProfilePath === location.pathname;

  const setIsOpen = (next) => {
    const resolved = typeof next === "function" ? next(isOpen) : next;
    setOpenMenuPath(resolved ? location.pathname : null);
  };

  const setIsProfileOpen = (next) => {
    const resolved = typeof next === "function" ? next(isProfileOpen) : next;
    setOpenProfilePath(resolved ? location.pathname : null);
  };

  useEffect(() => {
    function handleClickOutside(event) {
      if (
        profileDropdownRef.current &&
        !profileDropdownRef.current.contains(event.target)
      ) {
        setOpenProfilePath(null);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const handleLogout = () => {
    logout();
    setOpenProfilePath(null);
    setOpenMenuPath(null);
    navigate("/");
  };

  const isDriver = user?.role?.toLowerCase() === "driver";
  const verificationInfo = getVerificationSummary(user);

  return (
    <header className="sticky top-0 z-40 border-b border-stone-200 bg-white/95 backdrop-blur-sm">
      {/* Persistent Compliance & Driver Eligibility Notice */}
      <div className="bg-navy px-4 py-2 text-center text-xs font-medium text-white sm:px-6">
        <p className="mx-auto max-w-7xl leading-snug">
          Driver Notice: Only authorized drivers who are allowed to work
          off-campus can earn money through this platform.
        </p>
      </div>

      <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand */}
        <Link
          to="/"
          className="flex items-center gap-2.5 text-zinc-900 transition-opacity hover:opacity-90"
        >
          <BrandMark />
          <div className="flex items-baseline gap-2">
            <span className="font-display text-xl font-bold tracking-tight text-navy">
              UniVah
            </span>
            <span className="hidden text-xs font-medium text-zinc-400 sm:inline">
              Ruston, LA
            </span>
          </div>
        </Link>

        {/* Desktop Links */}
        <div className="hidden items-center gap-1 lg:flex">
          {navLinks.map((item) => {
            const active = location.pathname === item.to;
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`rounded-lg px-3.5 py-2 text-sm font-medium transition-colors ${
                  active
                    ? "bg-navy-soft font-semibold text-navy"
                    : "text-zinc-600 hover:bg-stone-100 hover:text-zinc-900"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </div>

        {/* Right Actions */}
        <div className="hidden items-center gap-2.5 md:flex">
          {isAuthenticated ? (
            <>
              <Link
                to="/offer-ride"
                className={getButtonClassName({
                  variant: "secondary",
                  size: "sm",
                })}
              >
                <Plus size={15} />
                Offer a Ride
              </Link>

              <div className="relative" ref={profileDropdownRef}>
                <button
                  type="button"
                  onClick={() => setIsProfileOpen((prev) => !prev)}
                  className={`flex items-center gap-2 rounded-lg border px-2 py-1.5 text-sm transition-colors ${
                    isProfileOpen
                      ? "border-navy/40 bg-navy-soft/60"
                      : "border-stone-200 bg-white hover:border-stone-300 hover:bg-stone-50"
                  }`}
                  aria-expanded={isProfileOpen}
                >
                  <UserAvatar
                    src={user?.avatar}
                    name={user?.name}
                    size="xs"
                    rounded="md"
                  />
                  <span className="max-w-28 truncate font-medium text-zinc-800">
                    {user?.name?.split(" ")[0] || "Account"}
                  </span>
                  <ChevronDown
                    size={14}
                    className={`text-zinc-400 transition-transform duration-150 ${
                      isProfileOpen ? "rotate-180 text-navy" : ""
                    }`}
                  />
                </button>

                {isProfileOpen && (
                  <div className="absolute right-0 mt-2 w-64 origin-top-right rounded-xl border border-stone-200 bg-white p-1.5 shadow-lg">
                    <div className="rounded-lg bg-stone-50 px-3 py-2.5">
                      <p className="truncate text-sm font-semibold text-zinc-900">
                        {user?.name || "Student User"}
                      </p>
                      <p className="truncate text-xs text-zinc-500">
                        {user?.email}
                      </p>
                      <div className="mt-2 flex items-center gap-2">
                        <span
                          className={`inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-semibold capitalize ${
                            isDriver
                              ? "bg-pine-soft text-pine"
                              : "bg-navy-soft text-navy"
                          }`}
                        >
                          {user?.role || "Passenger"}
                        </span>
                        <span className="text-[11px] text-zinc-500">
                          {verificationInfo.badgeLabel || "Unverified ID"}
                        </span>
                      </div>
                    </div>

                    <div className="my-1.5 border-t border-stone-100" />

                    <div className="space-y-0.5">
                      <Link
                        to="/profile"
                        onClick={() => setIsProfileOpen(false)}
                        className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-zinc-700 transition-colors hover:bg-stone-100 hover:text-zinc-900"
                      >
                        <User size={15} className="text-zinc-400" />
                        My Profile
                      </Link>

                      <Link
                        to="/my-rides"
                        onClick={() => setIsProfileOpen(false)}
                        className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-zinc-700 transition-colors hover:bg-stone-100 hover:text-zinc-900"
                      >
                        <Calendar size={15} className="text-zinc-400" />
                        My Rides & Bookings
                      </Link>

                      <Link
                        to="/offer-ride"
                        onClick={() => setIsProfileOpen(false)}
                        className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-zinc-700 transition-colors hover:bg-stone-100 hover:text-zinc-900"
                      >
                        <Plus size={15} className="text-zinc-400" />
                        Offer a Ride
                      </Link>
                    </div>

                    <div className="my-1.5 border-t border-stone-100" />

                    <button
                      type="button"
                      onClick={handleLogout}
                      className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-zinc-600 transition-colors hover:bg-red-50 hover:text-red-700"
                    >
                      <LogOut size={15} />
                      Sign Out
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                to="/login"
                className={getButtonClassName({
                  variant: "ghost",
                  size: "sm",
                })}
              >
                Sign In
              </Link>

              <Link
                to="/register"
                className={getButtonClassName({
                  variant: "primary",
                  size: "sm",
                })}
              >
                Join UniVah
              </Link>
            </div>
          )}
        </div>

        {/* Mobile Menu Toggle */}
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          className="rounded-lg p-2 text-zinc-700 transition-colors hover:bg-stone-100 md:hidden"
          aria-label="Toggle navigation"
          aria-expanded={isOpen}
        >
          {isOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </nav>

      {/* Mobile Drawer */}
      {isOpen && (
        <div className="border-t border-stone-200 bg-white px-4 py-4 md:hidden">
          <div className="flex flex-col gap-1">
            {navLinks.map((item) => {
              const active = location.pathname === item.to;
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={() => setIsOpen(false)}
                  className={`rounded-lg px-3.5 py-2.5 text-sm font-medium transition-colors ${
                    active
                      ? "bg-navy-soft font-semibold text-navy"
                      : "text-zinc-700 hover:bg-stone-100"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}

            {isAuthenticated ? (
              <div className="mt-3 border-t border-stone-200 pt-3">
                <div className="flex items-center gap-3 rounded-lg bg-stone-50 p-3">
                  <UserAvatar
                    src={user?.avatar}
                    name={user?.name}
                    size="sm"
                    rounded="md"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-zinc-900">
                      {user?.name || "Profile"}
                    </p>
                    <p className="truncate text-xs text-zinc-500">
                      {user?.email}
                    </p>
                  </div>
                </div>

                <div className="mt-2.5 flex flex-col gap-1">
                  <Link
                    to="/profile"
                    onClick={() => setIsOpen(false)}
                    className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-zinc-700 hover:bg-stone-100"
                  >
                    <User size={15} className="text-zinc-400" />
                    My Profile
                  </Link>

                  <Link
                    to="/my-rides"
                    onClick={() => setIsOpen(false)}
                    className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-zinc-700 hover:bg-stone-100"
                  >
                    <Calendar size={15} className="text-zinc-400" />
                    My Rides & Bookings
                  </Link>

                  <Link
                    to="/offer-ride"
                    onClick={() => setIsOpen(false)}
                    className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-zinc-700 hover:bg-stone-100"
                  >
                    <Plus size={15} className="text-zinc-400" />
                    Offer a Ride
                  </Link>

                  <button
                    type="button"
                    onClick={handleLogout}
                    className={getButtonClassName({
                      variant: "danger",
                      size: "sm",
                      fullWidth: true,
                      className: "mt-2",
                    })}
                  >
                    <LogOut size={15} />
                    Sign Out
                  </button>
                </div>
              </div>
            ) : (
              <div className="mt-3 flex flex-col gap-2 border-t border-stone-200 pt-3">
                <Link
                  to="/login"
                  onClick={() => setIsOpen(false)}
                  className={getButtonClassName({
                    variant: "secondary",
                    size: "sm",
                    fullWidth: true,
                  })}
                >
                  Sign In
                </Link>

                <Link
                  to="/register"
                  onClick={() => setIsOpen(false)}
                  className={getButtonClassName({
                    variant: "primary",
                    size: "sm",
                    fullWidth: true,
                  })}
                >
                  Join UniVah
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}

export default Navbar;
