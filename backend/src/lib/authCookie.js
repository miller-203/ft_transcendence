
const AUTH_COOKIE_NAME = "auth_token";
const sameSite = process.env.AUTH_COOKIE_SAME_SITE || "lax";
const secureCookie = process.env.NODE_ENV === "production" || sameSite === "none";
const cookieOptions = { httpOnly: true, secure: secureCookie, sameSite, path: "/", maxAge: 60 * 60 * 1000 };
const frontendOrigins = (process.env.FRONTEND_URL || "").split(",").map((origin) => origin.trim()).filter(Boolean);

function setAuthCookie(res, token) {
    res.set("Cache-Control", "no-store");
    res.cookie(AUTH_COOKIE_NAME, token, cookieOptions);
}

function clearAuthCookie(res) {
    res.set("Cache-Control", "no-store");
    const { maxAge, ...options } = cookieOptions;
    res.clearCookie(AUTH_COOKIE_NAME, options);
}

function readAuthCookie(req) {
    const prefix = `${AUTH_COOKIE_NAME}=`;
    const value = req.headers.cookie?.split(";").map((part) => part.trim()).find((part) => part.startsWith(prefix))?.slice(prefix.length);
    if (!value) return "";
    try {
        return decodeURIComponent(value);
    } catch {
        return "";
    }
}

function isTrustedOrigin(req) {
    const origin = req.get("Origin");
    return Boolean(origin && frontendOrigins.includes(origin));
}

function requireTrustedOrigin(req, res, next) {
    return req.get("Origin") && !isTrustedOrigin(req)
        ? res.status(403).json({ error: "Request origin is not allowed" })
        : next();
}

module.exports = { AUTH_COOKIE_NAME, setAuthCookie, clearAuthCookie, readAuthCookie, isTrustedOrigin, requireTrustedOrigin, secureCookie };
