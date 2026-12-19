const { rateLimit } = require("express-rate-limit");

const globalLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 200,

    standardHeaders: "draft-8",
    legacyHeaders: false,

    message: {
        error: "Too many requests. Please try again later."
    }
});


const loginLimiter = rateLimit({
    windowMs: 60 * 1000,
    limit: 10,
    standardHeaders: "draft-8",
    legacyHeaders: false,

    message: { error: "Too many login attempts" },
});

const registerLimiter = rateLimit({
    windowMs: 60 * 60 * 1000,
    limit: 10,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: { error: "Too many registration attempts" },
});

const logoutLimiter = rateLimit({
    windowMs: 60 * 1000,
    limit: 10,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: { error: "Too many logout attempts" },
});

module.exports = { loginLimiter, registerLimiter, logoutLimiter, globalLimiter };