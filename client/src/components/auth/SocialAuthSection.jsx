import { useState } from "react";
import { GraduationCap, Mail, CheckCircle2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { API_URL } from "../../config/api";
import { getButtonClassName } from "../common/buttonStyles";

const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID || "";

function loadGoogleIdentityScript() {
  return new Promise((resolve, reject) => {
    if (window.google?.accounts?.oauth2) {
      resolve(window.google);
      return;
    }

    const existing = document.querySelector(
      'script[src="https://accounts.google.com/gsi/client"]'
    );
    if (existing) {
      existing.addEventListener("load", () => resolve(window.google));
      existing.addEventListener("error", () =>
        reject(new Error("Failed to load Google Sign-In"))
      );
      return;
    }

    const script = document.createElement("script");
    script.src = "https://accounts.google.com/gsi/client";
    script.async = true;
    script.defer = true;
    script.onload = () => resolve(window.google);
    script.onerror = () =>
      reject(new Error("Unable to load Google Identity Services"));
    document.head.appendChild(script);
  });
}

function GoogleMark() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
      />
    </svg>
  );
}

function SocialAuthSection({ mode = "login" }) {
  const navigate = useNavigate();
  const { setUser } = useAuth();

  const [googleLoading, setGoogleLoading] = useState(false);
  const [showUniPanel, setShowUniPanel] = useState(false);
  const [uniStep, setUniStep] = useState("email"); // "email" | "verify"
  const [uniEmail, setUniEmail] = useState("");
  const [uniCode, setUniCode] = useState("");
  const [uniName, setUniName] = useState("");
  const [uniPhone, setUniPhone] = useState("");
  const [isNewUser, setIsNewUser] = useState(mode === "register");
  const [devCodeHint, setDevCodeHint] = useState("");
  const [uniLoading, setUniLoading] = useState(false);
  const [authMessage, setAuthMessage] = useState("");
  const [authError, setAuthError] = useState("");

  const handleGoogleClick = async () => {
    setAuthError("");
    setAuthMessage("");

    if (!GOOGLE_CLIENT_ID) {
      setAuthError(
        "Google Sign-In needs VITE_GOOGLE_CLIENT_ID configured in client/.env. You can use University Email (.edu) sign-in below right away."
      );
      return;
    }

    try {
      setGoogleLoading(true);
      const google = await loadGoogleIdentityScript();
      const client = google.accounts.oauth2.initTokenClient({
        client_id: GOOGLE_CLIENT_ID,
        scope: "openid email profile",
        callback: async (tokenResponse) => {
          try {
            if (tokenResponse?.error || !tokenResponse?.access_token) {
              throw new Error("Google sign-in was cancelled or failed.");
            }

            const res = await fetch(`${API_URL}/api/auth/google`, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ accessToken: tokenResponse.access_token }),
            });
            const data = await res.json();
            if (!res.ok) {
              throw new Error(data.message || "Google sign-in failed");
            }

            localStorage.setItem("token", data.token);
            setUser(data.user);
            navigate("/");
          } catch (err) {
            setAuthError(err.message || "Google sign-in failed");
          } finally {
            setGoogleLoading(false);
          }
        },
      });
      client.requestAccessToken();
    } catch (err) {
      setGoogleLoading(false);
      setAuthError(err.message || "Unable to start Google Sign-In");
    }
  };

  const handleSendUniCode = async (e) => {
    e.preventDefault();
    setAuthError("");
    setAuthMessage("");
    setDevCodeHint("");
    setUniLoading(true);

    try {
      const response = await fetch(`${API_URL}/api/auth/university/send-code`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: uniEmail }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || "Failed to send verification code");
      }

      setIsNewUser(Boolean(data.isNewUser));
      setUniStep("verify");
      setAuthMessage(data.message);
      if (data.devCode) {
        setDevCodeHint(data.devCode);
      }
    } catch (err) {
      setAuthError(err.message);
    } finally {
      setUniLoading(false);
    }
  };

  const handleVerifyUniCode = async (e) => {
    e.preventDefault();
    setAuthError("");
    setUniLoading(true);

    try {
      const response = await fetch(
        `${API_URL}/api/auth/university/verify-code`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            email: uniEmail,
            code: uniCode,
            name: uniName,
            phone: uniPhone,
          }),
        }
      );

      const data = await response.json();
      if (!response.ok) {
        if (data.requiresName) {
          setIsNewUser(true);
        }
        throw new Error(data.message || "Failed to verify code");
      }

      localStorage.setItem("token", data.token);
      setUser(data.user);
      navigate("/");
    } catch (err) {
      setAuthError(err.message);
    } finally {
      setUniLoading(false);
    }
  };

  const actionVerb = mode === "register" ? "Sign up" : "Continue";

  return (
    <div className="mt-5 space-y-2.5">
      <button
        type="button"
        onClick={handleGoogleClick}
        disabled={googleLoading}
        className={getButtonClassName({
          variant: "secondary",
          size: "md",
          fullWidth: true,
        })}
      >
        <GoogleMark />
        {googleLoading ? "Connecting to Google..." : `${actionVerb} with Google`}
      </button>

      <button
        type="button"
        onClick={() => {
          setShowUniPanel((prev) => !prev);
          setAuthError("");
        }}
        className={getButtonClassName({
          variant: showUniPanel ? "primary" : "secondary",
          size: "md",
          fullWidth: true,
        })}
      >
        <GraduationCap size={17} />
        {actionVerb} with University Email (.edu)
      </button>

      {authError && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs leading-5 text-red-700">
          {authError}
        </div>
      )}

      {showUniPanel && (
        <div className="rounded-xl border border-stone-200 bg-paper p-4">
          {uniStep === "email" ? (
            <form onSubmit={handleSendUniCode} className="space-y-3">
              <div>
                <label
                  htmlFor="uni-email"
                  className="mb-1 block text-xs font-semibold text-zinc-700"
                >
                  University Email Address
                </label>
                <div className="relative">
                  <Mail
                    size={15}
                    className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400"
                  />
                  <input
                    id="uni-email"
                    type="email"
                    required
                    value={uniEmail}
                    onChange={(e) => setUniEmail(e.target.value)}
                    placeholder="name@latech.edu"
                    className="w-full rounded-lg border border-stone-300 bg-white py-2 pl-9 pr-3 text-sm text-zinc-900 outline-none focus:border-navy focus:ring-2 focus:ring-navy/10"
                  />
                </div>
                <p className="mt-1 text-[11px] text-zinc-500">
                  We&apos;ll send a 6-digit verification code to sign in or
                  create your account automatically.
                </p>
              </div>

              <button
                type="submit"
                disabled={uniLoading}
                className={getButtonClassName({
                  variant: "primary",
                  size: "sm",
                  fullWidth: true,
                })}
              >
                {uniLoading ? "Sending Code..." : "Send Verification Code"}
              </button>
            </form>
          ) : (
            <form onSubmit={handleVerifyUniCode} className="space-y-3">
              {authMessage && (
                <div className="flex items-start gap-2 rounded-lg border border-pine/20 bg-pine-soft px-3 py-2 text-xs text-pine">
                  <CheckCircle2 size={14} className="mt-0.5 shrink-0" />
                  <span>{authMessage}</span>
                </div>
              )}

              {devCodeHint && (
                <div className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900">
                  Local dev preview (SMTP not configured): your verification
                  code is <strong className="font-bold tabular-nums">{devCodeHint}</strong>
                </div>
              )}

              <div>
                <label
                  htmlFor="uni-code"
                  className="mb-1 block text-xs font-semibold text-zinc-700"
                >
                  6-Digit Code
                </label>
                <input
                  id="uni-code"
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  required
                  value={uniCode}
                  onChange={(e) => setUniCode(e.target.value)}
                  placeholder="123456"
                  className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm tracking-widest text-zinc-900 tabular-nums outline-none focus:border-navy focus:ring-2 focus:ring-navy/10"
                />
              </div>

              {isNewUser && (
                <>
                  <div>
                    <label
                      htmlFor="uni-name"
                      className="mb-1 block text-xs font-semibold text-zinc-700"
                    >
                      Full Name
                    </label>
                    <input
                      id="uni-name"
                      type="text"
                      required
                      value={uniName}
                      onChange={(e) => setUniName(e.target.value)}
                      placeholder="Alex Johnson"
                      className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-zinc-900 outline-none focus:border-navy focus:ring-2 focus:ring-navy/10"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="uni-phone"
                      className="mb-1 block text-xs font-semibold text-zinc-700"
                    >
                      Phone Number{" "}
                      <span className="font-normal text-zinc-400">
                        (optional)
                      </span>
                    </label>
                    <input
                      id="uni-phone"
                      type="tel"
                      value={uniPhone}
                      onChange={(e) => setUniPhone(e.target.value)}
                      placeholder="(318) 555-0142"
                      className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-zinc-900 outline-none focus:border-navy focus:ring-2 focus:ring-navy/10"
                    />
                  </div>
                </>
              )}

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setUniStep("email");
                    setUniCode("");
                    setDevCodeHint("");
                    setAuthMessage("");
                    setAuthError("");
                  }}
                  className={getButtonClassName({
                    variant: "secondary",
                    size: "sm",
                  })}
                >
                  Change Email
                </button>

                <button
                  type="submit"
                  disabled={uniLoading}
                  className={getButtonClassName({
                    variant: "primary",
                    size: "sm",
                    className: "flex-1",
                  })}
                >
                  {uniLoading ? "Verifying..." : "Verify & Continue"}
                </button>
              </div>
            </form>
          )}
        </div>
      )}

      <div className="relative py-2">
        <div className="absolute inset-0 flex items-center" aria-hidden="true">
          <div className="w-full border-t border-stone-200" />
        </div>
        <div className="relative flex justify-center text-xs uppercase">
          <span className="bg-white px-2.5 font-medium text-zinc-400">
            or with email &amp; password
          </span>
        </div>
      </div>
    </div>
  );
}

export default SocialAuthSection;
