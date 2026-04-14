const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");
const connectDB = require("./config/db");
const authRoutes = require("./routes/authRoutes");
const { protect } = require("./middleware/authMiddleware");
const logRoutes = require("./routes/logRoutes");
const analyticsRoutes = require("./routes/analyticsRoutes");
const helmet = require("helmet");
const morgan = require("morgan");
const rateLimit = require("express-rate-limit");

dotenv.config();

// Connect database
connectDB();

const app = express();

app.use(helmet());
const allowedOrigins = [
  "http://localhost:5173", // Vite dev
  "http://localhost:3000",
  "https://codehabittracker-io.onrender.com/",
  process.env.CLIENT_URL, // production frontend
];

app.use(
  cors({
    origin: function (origin, callback) {
      if (!origin) return callback(null, true);

      if (allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error("Not allowed by CORS"));
      }
    },
    credentials: true,
  }),
);

if (process.env.NODE_ENV === "development") {
  app.use(morgan("dev"));
}

app.use(
  rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 100,
  }),
);

// app.use(cors());
app.use(express.json());

// Routes initializations
app.use("/api/auth", authRoutes);
app.use("/api/logs", logRoutes);
app.use("/api/analytics", analyticsRoutes);

//Route to check the protection working route
app.get("/api/protected", protect, (req, res) => {
  res.json({
    message: "You have accessed a protected route 🎉",
    user: req.user,
  });
});

// Initial Route for checking
app.get("/", (req, res) => {
  res.send("Code Habit Tracker API is running 🚀");
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
