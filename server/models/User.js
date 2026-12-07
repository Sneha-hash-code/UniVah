const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    phone: {
      type: String,
      default: "",
      trim: true,
    },

    password: {
      type: String,
      default: "",
    },

    role: {
      type: String,
      enum: ["passenger", "driver"],
      default: "passenger",
    },

    avatar: {
      type: String,
      default: "",
    },

    authProvider: {
      type: String,
      enum: ["local", "google", "university"],
      default: "local",
    },

    googleId: {
      type: String,
      default: "",
    },

    universityEmailVerified: {
      type: Boolean,
      default: false,
    },

    verification: {
      status: {
        type: String,
        enum: ["unverified", "pending", "verified", "rejected"],
        default: "unverified",
      },
      documentType: {
        type: String,
        enum: ["", "student_id", "green_card", "us_citizenship"],
        default: "",
      },
      documentLabel: {
        type: String,
        default: "",
      },
      institutionOrAuthority: {
        type: String,
        default: "",
        trim: true,
      },
      documentNumberLast4: {
        type: String,
        default: "",
        trim: true,
      },
      documentImage: {
        type: String,
        default: "",
      },
      submittedAt: {
        type: Date,
      },
      verifiedAt: {
        type: Date,
      },
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("User", userSchema);
