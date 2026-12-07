export const DOCUMENT_OPTIONS = [
  {
    value: "student_id",
    label: "Student ID Card",
    shortBadge: "Student ID Verified",
    authorityLabel: "University / College Name",
    authorityPlaceholder: "e.g. Louisiana Tech University",
    numberLabel: "Last 4 digits of Student ID (optional)",
  },
  {
    value: "green_card",
    label: "Green Card (Permanent Resident)",
    shortBadge: "Permanent Resident Verified",
    authorityLabel: "Issuing Authority",
    authorityPlaceholder: "e.g. USCIS",
    numberLabel: "Last 4 digits of Card Number (optional)",
  },
  {
    value: "us_citizenship",
    label: "U.S. Citizenship / Passport",
    shortBadge: "U.S. Citizen Verified",
    authorityLabel: "Document Type / Issuing Authority",
    authorityPlaceholder: "e.g. U.S. Passport / Certificate of Citizenship",
    numberLabel: "Last 4 digits of Document Number (optional)",
  },
];

export function getDocumentOption(documentType) {
  return DOCUMENT_OPTIONS.find((opt) => opt.value === documentType) || null;
}

export function getVerificationSummary(user) {
  const status = user?.verification?.status || "unverified";
  const docType = user?.verification?.documentType || "";
  const option = getDocumentOption(docType);
  const isUniversityEmail =
    Boolean(user?.universityEmailVerified) ||
    /\.edu$/i.test(user?.email || "");

  if (status === "verified") {
    return {
      status: "verified",
      isVerified: true,
      isPending: false,
      isUniversityEmail,
      badgeLabel: option?.shortBadge || "ID Verified",
      documentLabel: user?.verification?.documentLabel || option?.label || "Verified ID",
    };
  }

  if (status === "pending") {
    return {
      status: "pending",
      isVerified: false,
      isPending: true,
      isUniversityEmail,
      badgeLabel: "ID Verification Pending",
      documentLabel: user?.verification?.documentLabel || option?.label || "",
    };
  }

  if (isUniversityEmail) {
    return {
      status: "unverified",
      isVerified: false,
      isPending: false,
      isUniversityEmail: true,
      badgeLabel: ".edu Verified",
      documentLabel: "",
    };
  }

  return {
    status,
    isVerified: false,
    isPending: false,
    isUniversityEmail: false,
    badgeLabel: "",
    documentLabel: "",
  };
}
