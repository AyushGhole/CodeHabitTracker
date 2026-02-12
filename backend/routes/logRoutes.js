const express = require("express");
const router = express.Router();
const { addLog, getLogs, deleteLog } = require("../controllers/logController");
const { protect } = require("../middleware/authMiddleware");

router.post("/", protect, addLog);
router.get("/", protect, getLogs);
router.delete("/:id", protect, deleteLog);

module.exports = router;
