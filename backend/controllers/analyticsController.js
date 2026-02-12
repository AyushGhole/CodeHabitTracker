const CodingLog = require("../models/CodingLog");

// @desc Get weekly consistency
// @route GET /api/analytics/weekly
exports.getWeeklyConsistency = async (req, res) => {
  try {
    const today = new Date();
    const lastWeek = new Date();
    lastWeek.setDate(today.getDate() - 7);

    const logs = await CodingLog.find({
      userId: req.user._id,
      date: { $gte: lastWeek, $lte: today },
    });

    const uniqueDays = new Set(
      logs.map((log) => log.date.toISOString().split("T")[0]),
    );

    res.json({
      totalDaysCoded: uniqueDays.size,
      logs,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc Get most productive day
// @route GET /api/analytics/productive-day
exports.getMostProductiveDay = async (req, res) => {
  try {
    const logs = await CodingLog.find({ userId: req.user._id });

    const dayMap = {};

    logs.forEach((log) => {
      const day = new Date(log.date).toLocaleString("en-US", {
        weekday: "long",
      });

      dayMap[day] = (dayMap[day] || 0) + log.duration;
    });

    let maxDay = null;
    let maxDuration = 0;

    for (const day in dayMap) {
      if (dayMap[day] > maxDuration) {
        maxDuration = dayMap[day];
        maxDay = day;
      }
    }

    res.json({
      mostProductiveDay: maxDay,
      totalMinutes: maxDuration,
      breakdown: dayMap,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc Get coding streak
// @route GET /api/analytics/streak
exports.getCodingStreak = async (req, res) => {
  try {
    const logs = await CodingLog.find({ userId: req.user._id }).sort({
      date: -1,
    });

    if (logs.length === 0) {
      return res.json({ streak: 0 });
    }

    let streak = 0;
    let currentDate = new Date();

    for (let log of logs) {
      const logDate = new Date(log.date);

      const diff = Math.floor(
        (currentDate.setHours(0, 0, 0, 0) - logDate.setHours(0, 0, 0, 0)) /
          (1000 * 60 * 60 * 24),
      );

      if (diff === 0 || diff === 1) {
        streak++;
        currentDate = new Date(logDate);
      } else {
        break;
      }
    }

    res.json({ streak });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc Get productivity score
// @route GET /api/analytics/productivity-score
exports.getProductivityScore = async (req, res) => {
  try {
    const logs = await CodingLog.find({ userId: req.user._id });

    if (logs.length === 0) {
      return res.json({ productivityScore: 0 });
    }

    // Frequency (days coded)
    const uniqueDays = new Set(
      logs.map((log) => log.date.toISOString().split("T")[0]),
    );
    const frequency = uniqueDays.size;

    // Average Duration
    const totalDuration = logs.reduce((sum, log) => sum + log.duration, 0);
    const avgDuration = totalDuration / logs.length;

    // Consistency (simple streak)
    let streak = 0;
    let sortedLogs = logs.sort((a, b) => new Date(b.date) - new Date(a.date));
    let currentDate = new Date();

    for (let log of sortedLogs) {
      const logDate = new Date(log.date);
      const diff = Math.floor(
        (currentDate.setHours(0, 0, 0, 0) - logDate.setHours(0, 0, 0, 0)) /
          (1000 * 60 * 60 * 24),
      );

      if (diff === 0 || diff === 1) {
        streak++;
        currentDate = new Date(logDate);
      } else {
        break;
      }
    }

    const productivityScore =
      frequency * 0.4 + avgDuration * 0.4 + streak * 0.2;

    res.json({
      frequency,
      avgDuration,
      streak,
      productivityScore: Math.round(productivityScore),
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc Get rule-based suggestions
// @route GET /api/analytics/suggestions
exports.getSuggestions = async (req, res) => {
  try {
    const logs = await CodingLog.find({ userId: req.user._id });

    if (logs.length === 0) {
      return res.json({
        suggestions: ["Start logging your coding activity to get insights 📊"],
      });
    }

    const suggestions = [];

    // -------------------------
    // 1️⃣ Average Duration Rule
    // -------------------------
    const totalDuration = logs.reduce((sum, log) => sum + log.duration, 0);
    const avgDuration = totalDuration / logs.length;

    if (avgDuration < 30) {
      suggestions.push(
        "Your average session is less than 30 minutes. Try increasing session duration for better retention.",
      );
    }

    // -------------------------
    // 2️⃣ Streak Rule
    // -------------------------
    const sortedLogs = logs.sort((a, b) => new Date(b.date) - new Date(a.date));

    let streak = 0;
    let currentDate = new Date();

    for (let log of sortedLogs) {
      const logDate = new Date(log.date);

      const diff = Math.floor(
        (currentDate.setHours(0, 0, 0, 0) - logDate.setHours(0, 0, 0, 0)) /
          (1000 * 60 * 60 * 24),
      );

      if (diff === 0 || diff === 1) {
        streak++;
        currentDate = new Date(logDate);
      } else {
        break;
      }
    }

    if (streak < 3) {
      suggestions.push(
        "Your coding streak is below 3 days. Try maintaining a daily coding habit.",
      );
    }

    if (streak >= 7) {
      suggestions.push(
        "Excellent consistency! You're maintaining a strong coding streak 🔥",
      );
    }

    // -------------------------
    // 3️⃣ Weekend Productivity Rule
    // -------------------------
    let weekendMinutes = 0;
    let weekdayMinutes = 0;

    logs.forEach((log) => {
      const day = new Date(log.date).getDay(); // 0=Sun, 6=Sat

      if (day === 0 || day === 6) {
        weekendMinutes += log.duration;
      } else {
        weekdayMinutes += log.duration;
      }
    });

    if (weekendMinutes > weekdayMinutes) {
      suggestions.push(
        "You seem more productive on weekends. Consider redistributing effort during weekdays.",
      );
    }

    // -------------------------
    // 4️⃣ High Frequency Rule
    // -------------------------
    const uniqueDays = new Set(
      logs.map((log) => log.date.toISOString().split("T")[0]),
    );

    if (uniqueDays.size >= 5) {
      suggestions.push(
        "Great job coding frequently this week! Consistency builds mastery 💪",
      );
    }

    res.json({ suggestions });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
