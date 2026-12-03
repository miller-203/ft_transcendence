const { rateLimit } = require("express-rate-limit");

const publicApiLimiter = rateLimit({
    windowMs: 60 * 1000,
    limit: 30,
    message: { error: "Too many requests, try again later" }
});

module.exports = { publicApiLimiter };