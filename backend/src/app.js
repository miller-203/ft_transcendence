const express = require("express");

const { authRouter } = require("./routes/auth.routes");
const { usersRouter } = require("./routes/users.routes");
const coursesRouter = require("./routes/courses.routes");
const courseLessonsRouter = require("./routes/lessons.routes");
const adminRouter = require("./routes/admin.routes.js");
const { errorHandler } = require("./middlewares/errorHandler");
const { uploadPath } = require("./middlewares/upload.middleware");
const progressRouter = require("./routes/progress.routes.js");
const apiKeysRouter = require("./routes/apiKeys.routes");
const publicRouter = require("./routes/public.routes");
const fileRouter = require("./routes/files.routes.js");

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

app.use(cors({ origin: allowedOrigins, credentials: true }));
app.use("/uploads", express.static(uploadPath, {
    fallthrough: false,
    index: false,
    setHeaders: (res) => res.setHeader("X-Content-Type-Options", "nosniff"),
}));

// Parse JSON requests
app.post("/api/lessons/:courseId/lessons",
    express.json({ limit: "100kb" }));

app.patch("/api/lessons/:courseId/lessons/:lessonId",
    express.json({ limit: "100kb" }));

app.use(express.json({ limit: "10kb" }));

// Health check
app.get("/", (req, res) => {
    return res.status(200).json({
        status: "success",
        message: "API is running"
    });
});

// API routes
app.use("/api/lessons", fileRouter);
app.use("/api/courses", progressRouter);
app.use("/api/auth", authRouter);
app.use("/api/users", usersRouter);
app.use("/api/courses", coursesRouter);
app.use("/api/lessons", courseLessonsRouter);
app.use("/api/keys", apiKeysRouter);
app.use("/api/public", publicRouter);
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
