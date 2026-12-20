const crypto = require("crypto");

const cookieName = "google_oauth_state";
const cookiePath = "/api/auth/google/callback";

function signature(state) {
    return crypto.createHmac("sha256", process.env.SESSION_SECRET).update(state).digest("base64url");
}

function safeEqual(left, right) {
    const a = Buffer.from(left);
    const b = Buffer.from(right);
    return a.length === b.length && crypto.timingSafeEqual(a, b);
}

function startGoogleOAuth(res, secure) {
    const state = crypto.randomBytes(32).toString("base64url");
    res.cookie(cookieName, `${state}.${signature(state)}`, {
        httpOnly: true, sameSite: "lax", secure, maxAge: 10 * 60 * 1000, path: cookiePath,
    });
    return state;
}

function consumeGoogleOAuthState(req, res) {
    const state = typeof req.query.state === "string" ? req.query.state : "";
    const cookie = req.headers.cookie?.split(";").map((part) => part.trim()).find((part) => part.startsWith(`${cookieName}=`))?.slice(cookieName.length + 1) || "";
    const [savedState, savedSignature] = cookie.split(".");
    res.clearCookie(cookieName, { path: cookiePath });
    return state && savedState && savedSignature && safeEqual(state, savedState) && safeEqual(savedSignature, signature(savedState));
}

module.exports = { startGoogleOAuth, consumeGoogleOAuthState };
