const CodingLog = require("../models/CodingLog");

// @desc Add new coding log
// @route POST /api/logs
// exports.addLog = async (req, res) => {
//   try {
//     const { date, duration, language, activityType } = req.body;

//     const logDate = new Date(date);
//     const today = new Date();

//     //  Prevent future date
//     if (logDate > today) {
//       return res.status(400).json({ message: "Future dates are not allowed" });
//     }

//     //  Duration validation (extra safety)
//     if (duration > 720) {
//       return res.status(400).json({ message: "Max 12 hours allowed per day" });
//     }

//     const log = await CodingLog.create({
//       userId: req.user._id,
//       date: logDate,
//       duration,
//       language,
//       activityType,
//     });

//     res.status(201).json(log);
//   } catch (error) {
//     if (error.code === 11000) {
//       return res
//         .status(400)
//         .json({ message: "Log for this date already exists" });
//     }

//     res.status(500).json({ message: error.message });
//   }
// };

exports.addLog = async (req, res) => {
  try {
    const { date, duration, language, activityType } = req.body;

    const logDate = new Date(date);
    const today = new Date();

    // Normalize date (remove time part)
    logDate.setHours(0, 0, 0, 0);
    today.setHours(0, 0, 0, 0);

    // ❌ Prevent future date
    if (logDate > today) {
      return res.status(400).json({ message: "Future dates are not allowed" });
    }

    // ❌ Duration validation
    if (duration > 720) {
      return res
        .status(400)
        .json({ message: "Max 12 hours allowed per session" });
    }

    // 🔥 Count existing logs for that day
    const startOfDay = new Date(logDate);
    const endOfDay = new Date(logDate);
    endOfDay.setHours(23, 59, 59, 999);

    const existingLogsCount = await CodingLog.countDocuments({
      userId: req.user._id,
      date: { $gte: startOfDay, $lte: endOfDay },
    });

    if (existingLogsCount >= 3) {
      return res.status(400).json({
        message: "Maximum 3 logs allowed per day",
      });
    }

    const log = await CodingLog.create({
      userId: req.user._id,
      date: logDate,
      duration,
      language,
      activityType,
    });

    res.status(201).json(log);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc Get all logs of logged-in user
// @route GET /api/logs
exports.getLogs = async (req, res) => {
  try {
    const logs = await CodingLog.find({ userId: req.user._id }).sort({
      date: -1,
    });

    res.json(logs);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc Delete log
// @route DELETE /api/logs/:id
exports.deleteLog = async (req, res) => {
  try {
    const log = await CodingLog.findById(req.params.id);

    if (!log) {
      return res.status(404).json({ message: "Log not found" });
    }

    // Ensure user owns the log
    if (log.userId.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: "Not authorized" });
    }

    await log.deleteOne();

    res.json({ message: "Log removed successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
