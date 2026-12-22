
const AUTH_COOKIE_NAME = "auth_token";
const sameSite = process.env.AUTH_COOKIE_SAME_SITE || "lax";
function cookieOptions(req) {
    return {
        httpOnly: true,
        secure: sameSite === "none" || req?.secure === true,
        sameSite,
        path: "/",
        maxAge: 60 * 60 * 1000,
    };
}
function setAuthCookie(res, token) {
    res.set("Cache-Control", "no-store");
    res.cookie(AUTH_COOKIE_NAME, token, cookieOptions(res.req));
}

function clearAuthCookie(res) {
    res.set("Cache-Control", "no-store");
    const { maxAge, ...options } = cookieOptions(res.req);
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

module.exports = { AUTH_COOKIE_NAME, setAuthCookie, clearAuthCookie, readAuthCookie };
