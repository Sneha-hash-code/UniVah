import { useRef, useState } from "react";
import {
  ArrowRight,
  Calendar,
  Camera,
  Car,
  CheckCircle2,
  Clock,
  FileCheck2,
  LogOut,
  Mail,
  MapPin,
  Phone,
  Search,
  ShieldAlert,
  ShieldCheck,
  Upload,
} from "lucide-react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import UserAvatar from "../components/common/UserAvatar";
import { getButtonClassName } from "../components/common/buttonStyles";
import { compressImageFile } from "../utils/imageUpload";
import {
  DOCUMENT_OPTIONS,
  getDocumentOption,
  getVerificationSummary,
} from "../utils/verification";
import { API_URL } from "../config/api";

function Profile() {
  const { user, setUser, logout } = useAuth();
  const [activeTab, setActiveTab] = useState("overview");

  const avatarInputRef = useRef(null);
  const docInputRef = useRef(null);

  const [avatarLoading, setAvatarLoading] = useState(false);
  const [profileForm, setProfileForm] = useState({
    name: user?.name || "",
    phone: user?.phone || "",
  });
  const [profileSaving, setProfileSaving] = useState(false);

  const [docType, setDocType] = useState(
    user?.verification?.documentType || "student_id"
  );
  const [institutionOrAuthority, setInstitutionOrAuthority] = useState(
    user?.verification?.institutionOrAuthority || ""
  );
  const [documentNumberLast4, setDocumentNumberLast4] = useState(
    user?.verification?.documentNumberLast4 || ""
  );
  const [documentImage, setDocumentImage] = useState(
    user?.verification?.documentImage || ""
  );
  const [docSubmitting, setDocSubmitting] = useState(false);
  const [reviewLoading, setReviewLoading] = useState(false);
  const [showReplaceForm, setShowReplaceForm] = useState(false);

  const [feedback, setFeedback] = useState({ type: "", text: "" });

  const isDriver = user?.role?.toLowerCase() === "driver";
  const verificationInfo = getVerificationSummary(user);
  const selectedDocOption = getDocumentOption(docType);

  const mergeUpdatedUser = (updatedUser) => {
    setUser((prev) => ({
      ...(prev || {}),
      ...updatedUser,
      stats: prev?.stats,
    }));
  };

  const handleAvatarChange = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    try {
      setAvatarLoading(true);
      setFeedback({ type: "", text: "" });

      const compressed = await compressImageFile(file, {
        maxDimension: 480,
        quality: 0.82,
      });

      const token = localStorage.getItem("token");
      const response = await fetch(`${API_URL}/api/auth/profile`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ avatar: compressed }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || "Failed to update photo");
      }

      mergeUpdatedUser(data.user);
      setFeedback({ type: "success", text: "Profile photo updated." });
    } catch (err) {
      setFeedback({
        type: "error",
        text: err.message || "Unable to upload profile photo.",
      });
    } finally {
      setAvatarLoading(false);
    }
  };

  const handleRemoveAvatar = async () => {
    try {
      setAvatarLoading(true);
      setFeedback({ type: "", text: "" });

      const token = localStorage.getItem("token");
      const response = await fetch(`${API_URL}/api/auth/profile`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ avatar: "" }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || "Failed to remove photo");
      }

      mergeUpdatedUser(data.user);
      setFeedback({ type: "success", text: "Profile photo removed." });
    } catch (err) {
      setFeedback({ type: "error", text: err.message });
    } finally {
      setAvatarLoading(false);
    }
  };

  const handleProfileSave = async (e) => {
    e.preventDefault();
    try {
      setProfileSaving(true);
      setFeedback({ type: "", text: "" });

      const token = localStorage.getItem("token");
      const response = await fetch(`${API_URL}/api/auth/profile`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: profileForm.name,
          phone: profileForm.phone,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || "Failed to save profile");
      }

      mergeUpdatedUser(data.user);
      setFeedback({ type: "success", text: "Account details saved." });
    } catch (err) {
      setFeedback({ type: "error", text: err.message });
    } finally {
      setProfileSaving(false);
    }
  };

  const handleDocumentFileSelect = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    try {
      setFeedback({ type: "", text: "" });
      const compressed = await compressImageFile(file, {
        maxDimension: 1000,
        quality: 0.82,
      });
      setDocumentImage(compressed);
    } catch (err) {
      setFeedback({ type: "error", text: err.message });
    }
  };

  const handleSubmitVerification = async (e) => {
    e.preventDefault();
    try {
      setDocSubmitting(true);
      setFeedback({ type: "", text: "" });

      const token = localStorage.getItem("token");
      const response = await fetch(`${API_URL}/api/auth/verification`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          documentType: docType,
          institutionOrAuthority,
          documentNumberLast4,
          documentImage,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || "Failed to submit ID verification");
      }

      mergeUpdatedUser(data.user);
      setShowReplaceForm(false);
      setFeedback({
        type: "success",
        text: "ID card submitted for verification.",
      });
    } catch (err) {
      setFeedback({ type: "error", text: err.message });
    } finally {
      setDocSubmitting(false);
    }
  };

  const handleDemoApproveVerification = async () => {
    try {
      setReviewLoading(true);
      setFeedback({ type: "", text: "" });

      const token = localStorage.getItem("token");
      const response = await fetch(`${API_URL}/api/auth/verification/review`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: "verified" }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || "Failed to approve verification");
      }

      mergeUpdatedUser(data.user);
      setFeedback({
        type: "success",
        text: "Identity verification approved. Your verified badge is now active.",
      });
    } catch (err) {
      setFeedback({ type: "error", text: err.message });
    } finally {
      setReviewLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-paper px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl">
        {/* Feedback Banner */}
        {feedback.text && (
          <div
            className={`mb-5 rounded-xl border px-4 py-3 text-sm font-medium ${
              feedback.type === "error"
                ? "border-red-200 bg-red-50 text-red-700"
                : "border-pine/25 bg-pine-soft text-pine"
            }`}
          >
            {feedback.text}
          </div>
        )}

        {/* Profile Header Card */}
        <section className="rounded-xl border border-stone-200 bg-white p-6 sm:p-8">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-4 sm:items-center">
              <div className="relative shrink-0">
                <UserAvatar
                  src={user?.avatar}
                  name={user?.name}
                  size="xl"
                  rounded="xl"
                />
                <input
                  ref={avatarInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleAvatarChange}
                />
                <button
                  type="button"
                  disabled={avatarLoading}
                  onClick={() => avatarInputRef.current?.click()}
                  title="Upload profile photo"
                  aria-label="Upload profile photo"
                  className="absolute -bottom-1.5 -right-1.5 flex h-7 w-7 items-center justify-center rounded-full border border-stone-200 bg-white text-zinc-700 shadow-xs transition-colors hover:bg-stone-50 hover:text-navy"
                >
                  <Camera size={13} />
                </button>
              </div>

              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="font-display text-2xl font-bold text-zinc-900">
                    {user?.name || "Student User"}
                  </h1>

                  <span
                    className={`inline-flex items-center rounded-md px-2.5 py-0.5 text-xs font-semibold capitalize ${
                      isDriver
                        ? "bg-pine-soft text-pine"
                        : "bg-navy-soft text-navy"
                    }`}
                  >
                    {user?.role || "Passenger"}
                  </span>

                  {verificationInfo.badgeLabel && (
                    <span
                      className={`inline-flex items-center gap-1 rounded-md px-2.5 py-0.5 text-xs font-semibold ${
                        verificationInfo.isVerified
                          ? "bg-pine-soft text-pine"
                          : verificationInfo.isPending
                            ? "bg-amber-50 text-amber-800"
                            : "bg-navy-soft text-navy"
                      }`}
                    >
                      <ShieldCheck size={12} />
                      {verificationInfo.badgeLabel}
                    </span>
                  )}
                </div>

                <p className="mt-1 text-sm text-zinc-600">
                  {user?.email} • Ruston, LA
                </p>

                <div className="mt-2 flex flex-wrap items-center gap-3 text-xs">
                  <button
                    type="button"
                    disabled={avatarLoading}
                    onClick={() => avatarInputRef.current?.click()}
                    className="font-medium text-navy hover:underline"
                  >
                    {avatarLoading
                      ? "Uploading photo..."
                      : user?.avatar
                        ? "Change profile photo"
                        : "Add profile photo"}
                  </button>

                  {user?.avatar && (
                    <button
                      type="button"
                      disabled={avatarLoading}
                      onClick={handleRemoveAvatar}
                      className="font-medium text-zinc-500 hover:text-red-700"
                    >
                      Remove photo
                    </button>
                  )}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {isDriver ? (
                <Link
                  to="/offer-ride"
                  className={getButtonClassName({
                    variant: "primary",
                    size: "sm",
                  })}
                >
                  <Car size={15} />
                  Offer a Ride
                </Link>
              ) : (
                <Link
                  to="/find-ride"
                  className={getButtonClassName({
                    variant: "primary",
                    size: "sm",
                  })}
                >
                  <Search size={15} />
                  Find a Ride
                </Link>
              )}

              <button
                type="button"
                onClick={logout}
                className={getButtonClassName({
                  variant: "danger",
                  size: "sm",
                })}
              >
                <LogOut size={15} />
                Sign Out
              </button>
            </div>
          </div>

          {/* Navigation Tabs */}
          <div className="mt-7 flex gap-6 overflow-x-auto border-b border-stone-200">
            <button
              type="button"
              onClick={() => setActiveTab("overview")}
              className={`shrink-0 border-b-2 pb-3 text-sm font-semibold transition-colors ${
                activeTab === "overview"
                  ? "border-navy text-navy"
                  : "border-transparent text-zinc-500 hover:text-zinc-900"
              }`}
            >
              Overview
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("verification")}
              className={`flex shrink-0 items-center gap-1.5 border-b-2 pb-3 text-sm font-semibold transition-colors ${
                activeTab === "verification"
                  ? "border-navy text-navy"
                  : "border-transparent text-zinc-500 hover:text-zinc-900"
              }`}
            >
              <span>ID &amp; Student Verification</span>
              {!verificationInfo.isVerified && (
                <span className="h-2 w-2 rounded-full bg-amber-500" />
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                setProfileForm({
                  name: user?.name || "",
                  phone: user?.phone || "",
                });
                setActiveTab("account");
              }}
              className={`shrink-0 border-b-2 pb-3 text-sm font-semibold transition-colors ${
                activeTab === "account"
                  ? "border-navy text-navy"
                  : "border-transparent text-zinc-500 hover:text-zinc-900"
              }`}
            >
              Account Details
            </button>
          </div>
        </section>

        {activeTab === "overview" && (
          <div className="mt-6 grid gap-6 lg:grid-cols-12">
            {/* Left: Activity & Quick Links */}
            <div className="space-y-6 lg:col-span-8">
              {/* Verification Callout Card */}
              <div className="flex flex-col justify-between gap-4 rounded-xl border border-stone-200 bg-white p-5 sm:flex-row sm:items-center">
                <div className="flex items-start gap-3.5">
                  {verificationInfo.isVerified ? (
                    <ShieldCheck
                      size={22}
                      className="mt-0.5 shrink-0 text-pine"
                    />
                  ) : verificationInfo.isPending ? (
                    <Clock
                      size={22}
                      className="mt-0.5 shrink-0 text-amber-600"
                    />
                  ) : (
                    <ShieldAlert
                      size={22}
                      className="mt-0.5 shrink-0 text-navy"
                    />
                  )}

                  <div>
                    <h2 className="font-display text-sm font-bold text-zinc-900">
                      {verificationInfo.isVerified
                        ? `${verificationInfo.documentLabel} verified`
                        : verificationInfo.isPending
                          ? `${verificationInfo.documentLabel} pending review`
                          : "Verify your student or U.S. residency ID"}
                    </h2>
                    <p className="mt-1 text-xs leading-5 text-zinc-600">
                      {verificationInfo.isVerified
                        ? "Your verified badge is shown on your profile and rides so other students can travel with confidence."
                        : verificationInfo.isPending
                          ? "Your ID document has been uploaded and is awaiting review."
                          : "Upload your Student ID Card, Green Card, or U.S. Citizenship document to earn a verified badge."}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setActiveTab("verification")}
                  className={getButtonClassName({
                    variant: verificationInfo.isVerified
                      ? "secondary"
                      : "primary",
                    size: "sm",
                    className: "shrink-0",
                  })}
                >
                  {verificationInfo.isVerified ? "View ID Status" : "Verify ID"}
                </button>
              </div>

              {/* Summary Strip */}
              <div className="grid gap-4 sm:grid-cols-3">
                <div className="rounded-xl border border-stone-200 bg-white p-5">
                  <p className="text-xs font-medium uppercase tracking-wider text-zinc-500">
                    {isDriver ? "Rides Published" : "Rides Taken"}
                  </p>
                  <p className="mt-2 font-display text-2xl font-bold text-zinc-900 tabular-nums">
                    {isDriver
                      ? user?.stats?.ridesPublished ?? 0
                      : user?.stats?.ridesTaken ?? 0}
                  </p>
                </div>

                <div className="rounded-xl border border-stone-200 bg-white p-5">
                  <p className="text-xs font-medium uppercase tracking-wider text-zinc-500">
                    Verification
                  </p>
                  <p className="mt-2 font-display text-lg font-bold text-zinc-900">
                    {verificationInfo.isVerified
                      ? "ID Verified"
                      : verificationInfo.isPending
                        ? "Pending"
                        : verificationInfo.isUniversityEmail
                          ? ".edu Email"
                          : "Unverified"}
                  </p>
                </div>

                <div className="rounded-xl border border-stone-200 bg-white p-5">
                  <p className="text-xs font-medium uppercase tracking-wider text-zinc-500">
                    {isDriver ? "Passengers" : "Trips Shared"}
                  </p>
                  <p className="mt-2 font-display text-2xl font-bold text-zinc-900 tabular-nums">
                    {isDriver
                      ? user?.stats?.passengers ?? 0
                      : user?.stats?.ridesTaken ?? 0}
                  </p>
                </div>
              </div>

              {/* Quick Actions */}
              <div className="rounded-xl border border-stone-200 bg-white p-6">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-base font-bold text-zinc-900">
                    Quick Access
                  </h2>
                  <Link
                    to="/my-rides"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-navy hover:text-navy-hover"
                  >
                    Open My Rides
                    <ArrowRight size={13} />
                  </Link>
                </div>

                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <Link
                    to="/my-rides"
                    className="group rounded-lg border border-stone-200 bg-paper p-4 transition-colors hover:border-navy/40"
                  >
                    <div className="flex items-center justify-between">
                      <Calendar size={18} className="text-navy" />
                      <ArrowRight
                        size={14}
                        className="text-zinc-400 transition-transform group-hover:translate-x-0.5 group-hover:text-navy"
                      />
                    </div>
                    <h3 className="mt-3 font-display text-sm font-bold text-zinc-900">
                      My Rides &amp; Bookings
                    </h3>
                    <p className="mt-1 text-xs leading-5 text-zinc-600">
                      Track upcoming rides, pending seat requests, and past
                      trips.
                    </p>
                  </Link>

                  {isDriver ? (
                    <Link
                      to="/offer-ride"
                      className="group rounded-lg border border-stone-200 bg-paper p-4 transition-colors hover:border-navy/40"
                    >
                      <div className="flex items-center justify-between">
                        <Car size={18} className="text-pine" />
                        <ArrowRight
                          size={14}
                          className="text-zinc-400 transition-transform group-hover:translate-x-0.5 group-hover:text-navy"
                        />
                      </div>
                      <h3 className="mt-3 font-display text-sm font-bold text-zinc-900">
                        Publish a New Ride
                      </h3>
                      <p className="mt-1 text-xs leading-5 text-zinc-600">
                        Share open seats on your next drive around Ruston or
                        I-20.
                      </p>
                    </Link>
                  ) : (
                    <Link
                      to="/find-ride"
                      className="group rounded-lg border border-stone-200 bg-paper p-4 transition-colors hover:border-navy/40"
                    >
                      <div className="flex items-center justify-between">
                        <MapPin size={18} className="text-navy" />
                        <ArrowRight
                          size={14}
                          className="text-zinc-400 transition-transform group-hover:translate-x-0.5 group-hover:text-navy"
                        />
                      </div>
                      <h3 className="mt-3 font-display text-sm font-bold text-zinc-900">
                        Search Available Rides
                      </h3>
                      <p className="mt-1 text-xs leading-5 text-zinc-600">
                        Browse upcoming student departures to Monroe,
                        Shreveport, and beyond.
                      </p>
                    </Link>
                  )}
                </div>
              </div>
            </div>

            {/* Right: Contact Sidebar */}
            <aside className="lg:col-span-4">
              <div className="rounded-xl border border-stone-200 bg-white p-6">
                <h2 className="font-display text-base font-bold text-zinc-900">
                  Contact Information
                </h2>

                <dl className="mt-5 space-y-4 text-sm">
                  <div className="flex items-start gap-3">
                    <Mail size={16} className="mt-0.5 shrink-0 text-zinc-400" />
                    <div className="min-w-0">
                      <dt className="text-xs text-zinc-500">Email</dt>
                      <dd className="truncate font-medium text-zinc-900">
                        {user?.email || "N/A"}
                      </dd>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <Phone size={16} className="mt-0.5 shrink-0 text-zinc-400" />
                    <div>
                      <dt className="text-xs text-zinc-500">Phone</dt>
                      <dd className="font-medium text-zinc-900 tabular-nums">
                        {user?.phone || "Not provided"}
                      </dd>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <MapPin size={16} className="mt-0.5 shrink-0 text-zinc-400" />
                    <div>
                      <dt className="text-xs text-zinc-500">Home Base</dt>
                      <dd className="font-medium text-zinc-900">
                        Ruston, Louisiana
                      </dd>
                    </div>
                  </div>
                </dl>
              </div>
            </aside>
          </div>
        )}

        {activeTab === "verification" && (
          <div className="mt-6 grid gap-6 lg:grid-cols-12">
            <div className="rounded-xl border border-stone-200 bg-white p-6 sm:p-8 lg:col-span-8">
              <h2 className="font-display text-lg font-bold text-zinc-900">
                Identity &amp; Student Verification
              </h2>
              <p className="mt-1 text-sm leading-6 text-zinc-600">
                Upload a clear photo of your Student ID Card, Green Card, or
                U.S. Citizenship document so fellow riders and drivers know your
                identity is verified.
              </p>

              {/* Current Status Summary */}
              {user?.verification?.status &&
                user.verification.status !== "unverified" &&
                !showReplaceForm && (
                  <div className="mt-6 rounded-xl border border-stone-200 bg-paper p-5">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="flex items-start gap-3">
                        {verificationInfo.isVerified ? (
                          <CheckCircle2
                            size={20}
                            className="mt-0.5 shrink-0 text-pine"
                          />
                        ) : (
                          <FileCheck2
                            size={20}
                            className="mt-0.5 shrink-0 text-amber-600"
                          />
                        )}
                        <div>
                          <p className="font-display text-sm font-bold text-zinc-900">
                            {user.verification.documentLabel}
                          </p>
                          <p className="mt-0.5 text-xs text-zinc-600">
                            Status:{" "}
                            <span className="font-semibold capitalize">
                              {user.verification.status}
                            </span>
                            {user.verification.institutionOrAuthority &&
                              ` • ${user.verification.institutionOrAuthority}`}
                            {user.verification.documentNumberLast4 &&
                              ` • Ending in ${user.verification.documentNumberLast4}`}
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => setShowReplaceForm(true)}
                        className={getButtonClassName({
                          variant: "secondary",
                          size: "sm",
                        })}
                      >
                        Upload Different ID
                      </button>
                    </div>

                    {user.verification.documentImage && (
                      <div className="mt-4 overflow-hidden rounded-lg border border-stone-200 bg-white">
                        <img
                          src={user.verification.documentImage}
                          alt="Uploaded verification ID"
                          className="max-h-60 w-full object-contain"
                        />
                      </div>
                    )}

                    {verificationInfo.isPending && (
                      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-stone-200 pt-4">
                        <p className="text-xs text-zinc-600">
                          Document submitted for review. For testing, you can
                          approve it immediately below:
                        </p>
                        <button
                          type="button"
                          disabled={reviewLoading}
                          onClick={handleDemoApproveVerification}
                          className={getButtonClassName({
                            variant: "success",
                            size: "sm",
                          })}
                        >
                          {reviewLoading
                            ? "Approving..."
                            : "Approve Verification (Demo)"}
                        </button>
                      </div>
                    )}
                  </div>
                )}

              {(user?.verification?.status === "unverified" ||
                !user?.verification?.status ||
                showReplaceForm) && (
                <form
                  onSubmit={handleSubmitVerification}
                  className="mt-6 space-y-5"
                >
                  <div>
                    <label className="mb-2 block text-sm font-medium text-zinc-700">
                      Select ID Document Type
                    </label>
                    <div className="grid gap-3 sm:grid-cols-3">
                      {DOCUMENT_OPTIONS.map((opt) => {
                        const selected = docType === opt.value;
                        return (
                          <button
                            key={opt.value}
                            type="button"
                            onClick={() => setDocType(opt.value)}
                            className={`rounded-lg border p-3.5 text-left transition-colors ${
                              selected
                                ? "border-navy bg-navy-soft/60"
                                : "border-stone-200 bg-white hover:border-stone-300"
                            }`}
                          >
                            <p className="text-xs font-bold text-zinc-900">
                              {opt.label}
                            </p>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="doc-authority"
                        className="mb-1.5 block text-sm font-medium text-zinc-700"
                      >
                        {selectedDocOption?.authorityLabel ||
                          "Issuing Authority"}
                      </label>
                      <input
                        id="doc-authority"
                        type="text"
                        required
                        value={institutionOrAuthority}
                        onChange={(e) =>
                          setInstitutionOrAuthority(e.target.value)
                        }
                        placeholder={selectedDocOption?.authorityPlaceholder}
                        className="w-full rounded-lg border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-zinc-900 outline-none focus:border-navy focus:ring-2 focus:ring-navy/10"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="doc-last4"
                        className="mb-1.5 block text-sm font-medium text-zinc-700"
                      >
                        {selectedDocOption?.numberLabel ||
                          "Last 4 digits (optional)"}
                      </label>
                      <input
                        id="doc-last4"
                        type="text"
                        maxLength={4}
                        value={documentNumberLast4}
                        onChange={(e) =>
                          setDocumentNumberLast4(e.target.value.trim())
                        }
                        placeholder="e.g. 4821"
                        className="w-full rounded-lg border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-zinc-900 tabular-nums outline-none focus:border-navy focus:ring-2 focus:ring-navy/10"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-zinc-700">
                      Upload ID Card Photo
                    </label>
                    <input
                      ref={docInputRef}
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={handleDocumentFileSelect}
                    />

                    <div className="rounded-xl border border-dashed border-stone-300 bg-paper p-5 text-center">
                      {documentImage ? (
                        <div className="space-y-3">
                          <img
                            src={documentImage}
                            alt="Selected ID preview"
                            className="mx-auto max-h-56 rounded-lg border border-stone-200 bg-white object-contain"
                          />
                          <button
                            type="button"
                            onClick={() => docInputRef.current?.click()}
                            className={getButtonClassName({
                              variant: "secondary",
                              size: "sm",
                            })}
                          >
                            Choose Different Image
                          </button>
                        </div>
                      ) : (
                        <div>
                          <Upload
                            size={22}
                            className="mx-auto text-zinc-400"
                          />
                          <p className="mt-2 text-sm font-medium text-zinc-800">
                            Upload a clear photo of your{" "}
                            {selectedDocOption?.label}
                          </p>
                          <p className="mt-1 text-xs text-zinc-500">
                            JPG, PNG, or WebP up to 10 MB. Stored privately for
                            verification only.
                          </p>
                          <button
                            type="button"
                            onClick={() => docInputRef.current?.click()}
                            className={getButtonClassName({
                              variant: "secondary",
                              size: "sm",
                              className: "mt-4",
                            })}
                          >
                            Select Image
                          </button>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap justify-end gap-3 border-t border-stone-200 pt-5">
                    {showReplaceForm && (
                      <button
                        type="button"
                        onClick={() => setShowReplaceForm(false)}
                        className={getButtonClassName({
                          variant: "secondary",
                          size: "md",
                        })}
                      >
                        Cancel
                      </button>
                    )}

                    <button
                      type="submit"
                      disabled={docSubmitting || !documentImage}
                      className={getButtonClassName({
                        variant: "primary",
                        size: "md",
                      })}
                    >
                      {docSubmitting
                        ? "Submitting..."
                        : "Submit ID for Verification"}
                    </button>
                  </div>
                </form>
              )}
            </div>

            <aside className="space-y-4 lg:col-span-4">
              <div className="rounded-xl border border-stone-200 bg-white p-5">
                <h3 className="font-display text-sm font-bold text-zinc-900">
                  Accepted Documents
                </h3>
                <ul className="mt-3 space-y-2.5 text-xs leading-5 text-zinc-600">
                  <li>
                    • <strong>Student ID Card</strong> — Active university or
                    college student ID (Louisiana Tech, Grambling, ULM, etc.).
                  </li>
                  <li>
                    • <strong>Green Card</strong> — U.S. Permanent Resident Card
                    (Form I-551).
                  </li>
                  <li>
                    • <strong>U.S. Citizenship</strong> — U.S. Passport or
                    Certificate of Citizenship/Naturalization.
                  </li>
                </ul>
              </div>

              <div className="rounded-xl border border-stone-200 bg-white p-5">
                <h3 className="font-display text-sm font-bold text-zinc-900">
                  Privacy &amp; Driver Eligibility
                </h3>
                <p className="mt-2 text-xs leading-5 text-zinc-600">
                  Your uploaded ID photo is never shared publicly on ride
                  listings—other users only see your verification badge. Only
                  authorized drivers allowed to work off-campus may earn money
                  through UniVah.
                </p>
              </div>
            </aside>
          </div>
        )}

        {activeTab === "account" && (
          <div className="mt-6 rounded-xl border border-stone-200 bg-white p-6 sm:p-8">
            <h2 className="font-display text-lg font-bold text-zinc-900">
              Personal Information
            </h2>
            <p className="mt-1 text-sm text-zinc-600">
              Update your display name or phone number on UniVah.
            </p>

            <form onSubmit={handleProfileSave} className="mt-6 space-y-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="profile-name"
                    className="mb-1.5 block text-sm font-medium text-zinc-700"
                  >
                    Full Name
                  </label>
                  <input
                    id="profile-name"
                    type="text"
                    required
                    value={profileForm.name}
                    onChange={(e) =>
                      setProfileForm((prev) => ({
                        ...prev,
                        name: e.target.value,
                      }))
                    }
                    className="w-full rounded-lg border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-zinc-900 outline-none focus:border-navy focus:ring-2 focus:ring-navy/10"
                  />
                </div>

                <div>
                  <label
                    htmlFor="profile-phone"
                    className="mb-1.5 block text-sm font-medium text-zinc-700"
                  >
                    Phone Number
                  </label>
                  <input
                    id="profile-phone"
                    type="tel"
                    value={profileForm.phone}
                    onChange={(e) =>
                      setProfileForm((prev) => ({
                        ...prev,
                        phone: e.target.value,
                      }))
                    }
                    placeholder="(318) 555-0142"
                    className="w-full rounded-lg border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-zinc-900 tabular-nums outline-none focus:border-navy focus:ring-2 focus:ring-navy/10"
                  />
                </div>

                <div className="rounded-lg border border-stone-200 bg-paper p-4">
                  <dt className="text-xs font-medium uppercase tracking-wider text-zinc-500">
                    Email Address
                  </dt>
                  <dd className="mt-1 text-sm font-semibold text-zinc-900">
                    {user?.email || "N/A"}
                  </dd>
                </div>

                <div className="rounded-lg border border-stone-200 bg-paper p-4">
                  <dt className="text-xs font-medium uppercase tracking-wider text-zinc-500">
                    Sign-In Method &amp; Role
                  </dt>
                  <dd className="mt-1 text-sm font-semibold capitalize text-zinc-900">
                    {user?.authProvider || "local"} • {user?.role || "Passenger"}
                  </dd>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-stone-200 pt-6">
                <button
                  type="button"
                  onClick={logout}
                  className={getButtonClassName({
                    variant: "danger",
                    size: "md",
                  })}
                >
                  <LogOut size={15} />
                  Sign Out of UniVah
                </button>

                <button
                  type="submit"
                  disabled={profileSaving}
                  className={getButtonClassName({
                    variant: "primary",
                    size: "md",
                  })}
                >
                  {profileSaving ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </main>
  );
}

export default Profile;
