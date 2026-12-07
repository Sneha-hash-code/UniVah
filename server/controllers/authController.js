const crypto = require("crypto");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const nodemailer = require("nodemailer");
const User = require("../models/User");
const Ride = require("../models/Ride");
const RideRequest = require("../models/RideRequest");
const EmailOtp = require("../models/EmailOtp");

const DOCUMENT_LABELS = {
  student_id: "Student ID Card",
  green_card: "U.S. Permanent Resident Card (Green Card)",
  us_citizenship: "U.S. Citizenship / Passport",
};

function isUniversityEmail(email) {
  if (!email || typeof email !== "string") return false;
  return /^[a-z0-9._%+-]+@[a-z0-9.-]+\.edu$/i.test(email.trim());
}

function formatUserResponse(user, { includeDocumentImage = false } = {}) {
  const verification = user.verification || {};
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    phone: user.phone || "",
    role: user.role,
    avatar: user.avatar || "",
    authProvider: user.authProvider || "local",
    universityEmailVerified: Boolean(user.universityEmailVerified),
    verification: {
      status: verification.status || "unverified",
      documentType: verification.documentType || "",
      documentLabel: verification.documentLabel || "",
      institutionOrAuthority: verification.institutionOrAuthority || "",
      documentNumberLast4: verification.documentNumberLast4 || "",
      hasDocumentImage: Boolean(verification.documentImage),
      ...(includeDocumentImage
        ? { documentImage: verification.documentImage || "" }
        : {}),
      submittedAt: verification.submittedAt || null,
      verifiedAt: verification.verifiedAt || null,
    },
  };
}

function signAuthToken(userId) {
  return jwt.sign({ userId }, process.env.JWT_SECRET, {
    expiresIn: "7d",
  });
}

async function sendUniversityOtpEmail(email, code) {
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, SMTP_FROM } = process.env;
  if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS) {
    console.log(`[UniVah Dev] University verification code for ${email}: ${code}`);
    return { sentViaEmail: false };
  }

  const transporter = nodemailer.createTransport({
    host: SMTP_HOST,
    port: Number(SMTP_PORT) || 587,
    secure: Number(SMTP_PORT) === 465,
    auth: {
      user: SMTP_USER,
      pass: SMTP_PASS,
    },
  });

  await transporter.sendMail({
    from: SMTP_FROM || `UniVah <${SMTP_USER}>`,
    to: email,
    subject: "Your UniVah university sign-in code",
    text: `Your UniVah verification code is ${code}. It expires in 10 minutes.`,
    html: `<div style="font-family:Inter,Arial,sans-serif;max-width:480px;margin:0 auto;padding:24px;color:#18181b;">
      <h2 style="margin:0 0 12px;color:#1B365D;">UniVah University Sign-In</h2>
      <p style="margin:0 0 16px;font-size:14px;line-height:1.6;">Enter this 6-digit verification code to continue with your university email:</p>
      <div style="font-size:28px;font-weight:700;letter-spacing:6px;padding:14px 18px;background:#F7F6F2;border:1px solid #E5E7EB;border-radius:8px;text-align:center;color:#1B365D;">${code}</div>
      <p style="margin:16px 0 0;font-size:12px;color:#71717a;">This code expires in 10 minutes. If you did not request it, you can ignore this email.</p>
    </div>`,
  });

  return { sentViaEmail: true };
}

const registerUser = async (req, res) => {
  try {
    const { name, email, phone, password, role, avatar } = req.body;

    if (!name || !email || !phone || !password) {
      return res.status(400).json({
        message: "Please provide all required fields",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const existingUser = await User.findOne({ email: normalizedEmail });

    if (existingUser) {
      return res.status(409).json({
        message: "An account with this email already exists",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      phone: phone.trim(),
      password: hashedPassword,
      role: role || "passenger",
      avatar: typeof avatar === "string" ? avatar : "",
      authProvider: isUniversityEmail(normalizedEmail) ? "university" : "local",
    });

    res.status(201).json({
      message: "Account created successfully",
      user: formatUserResponse(user),
    });
  } catch (error) {
    console.error("Registration error:", error);

    res.status(500).json({
      message: "Something went wrong while creating your account",
    });
  }
};

const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message: "Please provide email and password",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const user = await User.findOne({ email: normalizedEmail });

    if (!user) {
      return res.status(401).json({
        message: "Invalid email or password",
      });
    }

    if (!user.password) {
      return res.status(400).json({
        message:
          "This account uses Google or University Email sign-in. Please use that option to continue.",
      });
    }

    const isPasswordCorrect = await bcrypt.compare(password, user.password);

    if (!isPasswordCorrect) {
      return res.status(401).json({
        message: "Invalid email or password",
      });
    }

    const token = signAuthToken(user._id);

    res.status(200).json({
      message: "Login successful",
      token,
      user: formatUserResponse(user, { includeDocumentImage: true }),
    });
  } catch (error) {
    console.error("Login error:", error);

    res.status(500).json({
      message: "Something went wrong while logging in",
    });
  }
};

const googleAuth = async (req, res) => {
  try {
    const { credential, accessToken } = req.body;

    if (!credential && !accessToken) {
      return res.status(400).json({
        message: "Google authentication token is required",
      });
    }

    let profile = null;

    if (credential) {
      const verifyRes = await fetch(
        `https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(
          credential
        )}`
      );
      if (!verifyRes.ok) {
        return res.status(401).json({
          message: "Unable to verify Google credential",
        });
      }
      const tokenInfo = await verifyRes.json();
      if (
        process.env.GOOGLE_CLIENT_ID &&
        tokenInfo.aud !== process.env.GOOGLE_CLIENT_ID
      ) {
        return res.status(401).json({
          message: "Google token audience mismatch",
        });
      }
      profile = {
        sub: tokenInfo.sub,
        email: tokenInfo.email,
        emailVerified: tokenInfo.email_verified === "true",
        name: tokenInfo.name || tokenInfo.email?.split("@")[0],
        picture: tokenInfo.picture || "",
      };
    } else {
      const userInfoRes = await fetch(
        "https://www.googleapis.com/oauth2/v3/userinfo",
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        }
      );
      if (!userInfoRes.ok) {
        return res.status(401).json({
          message: "Unable to verify Google access token",
        });
      }
      const userInfo = await userInfoRes.json();
      profile = {
        sub: userInfo.sub,
        email: userInfo.email,
        emailVerified: Boolean(userInfo.email_verified),
        name: userInfo.name || userInfo.email?.split("@")[0],
        picture: userInfo.picture || "",
      };
    }

    if (!profile?.email || !profile.emailVerified) {
      return res.status(401).json({
        message: "A verified Google email address is required",
      });
    }

    const normalizedEmail = profile.email.trim().toLowerCase();
    let user = await User.findOne({ email: normalizedEmail });

    if (!user) {
      user = await User.create({
        name: profile.name || "UniVah Member",
        email: normalizedEmail,
        phone: "",
        password: "",
        role: "passenger",
        avatar: profile.picture || "",
        authProvider: "google",
        googleId: profile.sub || "",
        universityEmailVerified: isUniversityEmail(normalizedEmail),
      });
    } else {
      let dirty = false;
      if (!user.googleId && profile.sub) {
        user.googleId = profile.sub;
        dirty = true;
      }
      if (!user.avatar && profile.picture) {
        user.avatar = profile.picture;
        dirty = true;
      }
      if (isUniversityEmail(normalizedEmail) && !user.universityEmailVerified) {
        user.universityEmailVerified = true;
        dirty = true;
      }
      if (dirty) {
        await user.save();
      }
    }

    const token = signAuthToken(user._id);

    res.status(200).json({
      message: "Signed in with Google",
      token,
      user: formatUserResponse(user, { includeDocumentImage: true }),
    });
  } catch (error) {
    console.error("Google auth error:", error);
    res.status(500).json({
      message: "Something went wrong during Google sign-in",
    });
  }
};

const sendUniversityCode = async (req, res) => {
  try {
    const { email } = req.body;
    const normalizedEmail = (email || "").trim().toLowerCase();

    if (!isUniversityEmail(normalizedEmail)) {
      return res.status(400).json({
        message:
          "Please enter a valid university email address ending in .edu (e.g. name@latech.edu)",
      });
    }

    const existingUser = await User.findOne({ email: normalizedEmail }).select(
      "_id name"
    );

    const code = String(crypto.randomInt(100000, 1000000));
    const codeHash = crypto.createHash("sha256").update(code).digest("hex");

    await EmailOtp.deleteMany({ email: normalizedEmail });
    await EmailOtp.create({
      email: normalizedEmail,
      codeHash,
      expiresAt: new Date(Date.now() + 10 * 60 * 1000),
    });

    const { sentViaEmail } = await sendUniversityOtpEmail(normalizedEmail, code);

    res.status(200).json({
      message: sentViaEmail
        ? `Verification code sent to ${normalizedEmail}`
        : `Verification code generated for ${normalizedEmail}`,
      isNewUser: !existingUser,
      sentViaEmail,
      ...(!sentViaEmail && process.env.NODE_ENV !== "production"
        ? { devCode: code }
        : {}),
    });
  } catch (error) {
    console.error("Send university code error:", error);
    res.status(500).json({
      message: "Failed to send university verification code",
    });
  }
};

const verifyUniversityCode = async (req, res) => {
  try {
    const { email, code, name, phone } = req.body;
    const normalizedEmail = (email || "").trim().toLowerCase();
    const trimmedCode = (code || "").trim();

    if (!isUniversityEmail(normalizedEmail) || !trimmedCode) {
      return res.status(400).json({
        message: "Please provide your .edu email and 6-digit verification code",
      });
    }

    const otpRecord = await EmailOtp.findOne({ email: normalizedEmail });

    if (!otpRecord || otpRecord.expiresAt < new Date()) {
      return res.status(400).json({
        message: "Verification code expired or not found. Request a new code.",
      });
    }

    if (otpRecord.attempts >= 5) {
      await EmailOtp.deleteOne({ _id: otpRecord._id });
      return res.status(429).json({
        message: "Too many incorrect attempts. Please request a new code.",
      });
    }

    const submittedHash = crypto
      .createHash("sha256")
      .update(trimmedCode)
      .digest("hex");

    if (submittedHash !== otpRecord.codeHash) {
      otpRecord.attempts += 1;
      await otpRecord.save();
      return res.status(401).json({
        message: "Invalid verification code",
      });
    }

    let user = await User.findOne({ email: normalizedEmail });

    if (!user) {
      if (!name || !name.trim()) {
        return res.status(400).json({
          message: "Please enter your full name to finish creating your account",
          requiresName: true,
        });
      }

      user = await User.create({
        name: name.trim(),
        email: normalizedEmail,
        phone: (phone || "").trim(),
        password: "",
        role: "passenger",
        authProvider: "university",
        universityEmailVerified: true,
      });
    } else if (!user.universityEmailVerified) {
      user.universityEmailVerified = true;
      await user.save();
    }

    await EmailOtp.deleteOne({ _id: otpRecord._id });

    const token = signAuthToken(user._id);

    res.status(200).json({
      message: "University email verified successfully",
      token,
      user: formatUserResponse(user, { includeDocumentImage: true }),
    });
  } catch (error) {
    console.error("Verify university code error:", error);
    res.status(500).json({
      message: "Something went wrong while verifying your university email",
    });
  }
};

const getCurrentUser = async (req, res) => {
  try {
    const user = await User.findById(req.userId).select("-password");

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    let stats = {
      ridesPublished: 0,
      ridesTaken: 0,
      passengers: 0,
      rating: null,
    };

    if (user.role === "driver") {
      stats.ridesPublished = await Ride.countDocuments({
        driver: user._id,
      });

      const driverRides = await Ride.find({
        driver: user._id,
      }).select("_id");

      const rideIds = driverRides.map((ride) => ride._id);

      if (rideIds.length > 0) {
        stats.passengers = await RideRequest.countDocuments({
          ride: { $in: rideIds },
          status: "Accepted",
        });
      }
    } else {
      stats.ridesTaken = await RideRequest.countDocuments({
        passenger: user._id,
        status: "Accepted",
      });
    }

    res.status(200).json({
      user: {
        ...formatUserResponse(user, { includeDocumentImage: true }),
        stats,
      },
    });
  } catch (error) {
    console.error("Get current user error:", error);

    res.status(500).json({
      message: "Something went wrong",
    });
  }
};

const updateProfile = async (req, res) => {
  try {
    const { name, phone, avatar } = req.body;
    const user = await User.findById(req.userId).select("-password");

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    if (typeof name === "string" && name.trim()) {
      user.name = name.trim();
    }

    if (typeof phone === "string") {
      user.phone = phone.trim();
    }

    if (typeof avatar === "string") {
      if (
        avatar !== "" &&
        !avatar.startsWith("data:image/") &&
        !avatar.startsWith("http://") &&
        !avatar.startsWith("https://")
      ) {
        return res.status(400).json({
          message: "Profile photo must be a valid image file or URL",
        });
      }
      user.avatar = avatar;
    }

    await user.save();

    res.status(200).json({
      message: "Profile updated",
      user: formatUserResponse(user, { includeDocumentImage: true }),
    });
  } catch (error) {
    console.error("Update profile error:", error);
    res.status(500).json({
      message: "Failed to update profile",
    });
  }
};

const submitVerificationDocument = async (req, res) => {
  try {
    const {
      documentType,
      institutionOrAuthority,
      documentNumberLast4,
      documentImage,
    } = req.body;

    if (!DOCUMENT_LABELS[documentType]) {
      return res.status(400).json({
        message:
          "Please select Student ID Card, Green Card, or U.S. Citizenship",
      });
    }

    if (
      !documentImage ||
      typeof documentImage !== "string" ||
      !documentImage.startsWith("data:image/")
    ) {
      return res.status(400).json({
        message: "Please upload a clear photo of your ID document",
      });
    }

    const user = await User.findById(req.userId).select("-password");
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    user.verification = {
      status: "pending",
      documentType,
      documentLabel: DOCUMENT_LABELS[documentType],
      institutionOrAuthority: (institutionOrAuthority || "").trim(),
      documentNumberLast4: (documentNumberLast4 || "").trim().slice(-4),
      documentImage,
      submittedAt: new Date(),
      verifiedAt: null,
    };

    await user.save();

    res.status(200).json({
      message:
        "Verification document submitted and is currently pending review",
      user: formatUserResponse(user, { includeDocumentImage: true }),
    });
  } catch (error) {
    console.error("Submit verification error:", error);
    res.status(500).json({
      message: "Failed to submit verification document",
    });
  }
};

const reviewVerificationStatus = async (req, res) => {
  try {
    const { status } = req.body;
    if (!["verified", "rejected"].includes(status)) {
      return res.status(400).json({
        message: "Status must be verified or rejected",
      });
    }

    const user = await User.findById(req.userId).select("-password");
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    if (!user.verification?.documentType || !user.verification?.documentImage) {
      return res.status(400).json({
        message: "Please submit an ID document before reviewing verification",
      });
    }

    user.verification.status = status;
    user.verification.verifiedAt = status === "verified" ? new Date() : null;
    await user.save();

    res.status(200).json({
      message:
        status === "verified"
          ? "Identity verification approved"
          : "Verification document rejected",
      user: formatUserResponse(user, { includeDocumentImage: true }),
    });
  } catch (error) {
    console.error("Review verification error:", error);
    res.status(500).json({
      message: "Failed to update verification status",
    });
  }
};

module.exports = {
  registerUser,
  loginUser,
  googleAuth,
  sendUniversityCode,
  verifyUniversityCode,
  getCurrentUser,
  updateProfile,
  submitVerificationDocument,
  reviewVerificationStatus,
};
