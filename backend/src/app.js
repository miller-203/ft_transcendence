const express = require("express");
const session = require("express-session");
const passport = require("passport");

const authRouter = require("./routes/auth.routes");
const usersRouter = require("./routes/users.routes");
const coursesRouter = require("./routes/courses.routes");
const courseLessonsRouter = require("./routes/lessons.routes");
const adminRouter = require("./routes/admin.routes.js");
const { errorHandler } = require("./middlewares/errorHandler");


const app = express();

if (process.env.TRUST_PROXY === "1") {
    app.set("trust proxy", 1);
}

// Security middleware
const helmet = require("helmet");
const cors = require("cors");

app.use(helmet());

const allowedOrigins = (process.env.FRONTEND_URL || "http://localhost:5173,https://localhost:3000")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);

app.use(cors({ origin: allowedOrigins }));

// Parse JSON requests
app.use(express.json({ limit: "10kb" }));

if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
    if (!process.env.SESSION_SECRET || process.env.SESSION_SECRET.length < 32) {
        throw new Error("SESSION_SECRET must be set to at least 32 characters when Google OAuth is enabled");
    }
    app.use(session({
        name: "oauth.sid",
        secret: process.env.SESSION_SECRET,
        resave: false,
        saveUninitialized: false,
        cookie: {
            httpOnly: true,
            sameSite: "lax",
            secure: process.env.NODE_ENV === "production",
            maxAge: 10 * 60 * 1000,
        },
    }));
}
app.use(passport.initialize());

// Health check
app.get("/", (req, res) => {
    return res.status(200).json({
        status: "success",
        message: "API is running"
    });
});

// API routes
app.use("/api/auth", authRouter);
app.use("/api/users", usersRouter);
app.use("/api/courses", coursesRouter);
app.use("/api/lessons", courseLessonsRouter);
app.use("/api/admin", adminRouter);

// Handle unknown routes
app.use((req, res) => {
    return res.status(404).json({
        status: "error",
        message: "Page not found"
    });
});

// Handle unexpected errors
app.use(errorHandler);

module.exports = app;
