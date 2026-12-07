const express = require("express");

const {
  registerUser,
  loginUser,
  googleAuth,
  sendUniversityCode,
  verifyUniversityCode,
  getCurrentUser,
  updateProfile,
  submitVerificationDocument,
  reviewVerificationStatus,
} = require("../controllers/authController");

const protect = require("../middleware/authMiddleware");

const router = express.Router();

router.post("/register", registerUser);
router.post("/login", loginUser);
router.post("/google", googleAuth);
router.post("/university/send-code", sendUniversityCode);
router.post("/university/verify-code", verifyUniversityCode);
router.get("/me", protect, getCurrentUser);
router.patch("/profile", protect, updateProfile);
router.post("/verification", protect, submitVerificationDocument);
router.patch("/verification/review", protect, reviewVerificationStatus);

module.exports = router;
