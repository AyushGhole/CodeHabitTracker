const express = require("express");
const router = express.Router();
const {
  getWeeklyConsistency,
  getMostProductiveDay,
  getCodingStreak,
  getProductivityScore,
  getSuggestions,
} = require("../controllers/analyticsController");

const { protect } = require("../middleware/authMiddleware");

router.get("/weekly", protect, getWeeklyConsistency);
router.get("/productive-day", protect, getMostProductiveDay);
router.get("/streak", protect, getCodingStreak);
router.get("/productivity-score", protect, getProductivityScore);
router.get("/suggestions", protect, getSuggestions);

module.exports = router;
