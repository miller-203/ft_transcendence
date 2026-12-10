const AUTH_COOKIE_NAME = process.env.NODE_ENV === "production" ? "__Host-learnhub_auth" : "learnhub_auth";

function cookieOptions() {
    const configuredSameSite = (process.env.AUTH_COOKIE_SAME_SITE || "lax").toLowerCase();
    const sameSite = ["lax", "strict", "none"].includes(configuredSameSite) ? configuredSameSite : "lax";
    return {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production" || sameSite === "none",
        sameSite,
        path: "/",
        maxAge: 60 * 60 * 1000,
    };
}

function setAuthCookie(res, token) {
    res.set("Cache-Control", "no-store");
    res.cookie(AUTH_COOKIE_NAME, token, cookieOptions());
}

function clearAuthCookie(res) {
    const { maxAge, ...options } = cookieOptions();
    res.set("Cache-Control", "no-store");
    res.clearCookie(AUTH_COOKIE_NAME, options);
}

function readAuthCookie(req) {
    const prefix = `${AUTH_COOKIE_NAME}=`;
    const item = (req.headers.cookie || "").split(";").map((part) => part.trim()).find((part) => part.startsWith(prefix));
    if (!item) return "";
    const value = item.slice(prefix.length);
    try {
        return decodeURIComponent(value);
    } catch {
        return "";
    }
}

function isTrustedOrigin(req) {
    const origin = req.get("Origin");
    const allowedOrigins = (process.env.FRONTEND_URL || "http://localhost:5173,https://localhost:3000")
        .split(",")
        .map((value) => value.trim())
        .filter(Boolean);
    return Boolean(origin && allowedOrigins.includes(origin));
}

function requireTrustedOrigin(req, res, next) {
    if (req.get("Origin") && !isTrustedOrigin(req)) {
        return res.status(403).json({ error: "Request origin is not allowed" });
    }
    return next();
}

module.exports = { AUTH_COOKIE_NAME, setAuthCookie, clearAuthCookie, readAuthCookie, isTrustedOrigin, requireTrustedOrigin };
