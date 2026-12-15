const crypto = require("crypto");
const fs = require("fs");
const { registerUser, loginUser, loginWithGoogle } = require("../services/auth.service");
const { signToken } = require("../lib/jwt");
const { setAuthCookie, clearAuthCookie } = require("../lib/authCookie");
const { prisma } = require("../config/prisma");

function googleConfig() {
    const { GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, SESSION_SECRET } = process.env;
    if (!GOOGLE_CLIENT_ID || !GOOGLE_CLIENT_SECRET || !SESSION_SECRET || SESSION_SECRET.length < 32) return null;
    const callbackUrl = process.env.GOOGLE_CALLBACK_URL || "http://localhost:8000/api/auth/google/callback";
    return { GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, SESSION_SECRET, callbackUrl };
}

function frontendCallbackUrl() {
    const frontendOrigin = (process.env.FRONTEND_URL || "http://localhost:5173").split(",")[0].trim();
    return new URL("/auth/callback", frontendOrigin);
}

function finishGoogleSignIn(res, { token, user, error }, status = 302) {
    if (token) setAuthCookie(res, token);
    const callbackUrl = frontendCallbackUrl();
    const fragment = new URLSearchParams();
    if (user) fragment.set("user", JSON.stringify(user));
    if (error) fragment.set("error", error);
    callbackUrl.hash = fragment.toString();
    return res.redirect(status, callbackUrl.toString());
}

function cookieValue(req, name) {
    const pair = (req.headers.cookie || "").split(";").map((part) => part.trim()).find((part) => part.startsWith(`${name}=`));
    return pair ? decodeURIComponent(pair.slice(name.length + 1)) : "";
}

function stateSignature(state, secret) {
    return crypto.createHmac("sha256", secret).update(state).digest("base64url");
}

function safeEqual(left, right) {
    const a = Buffer.from(left);
    const b = Buffer.from(right);
    return a.length === b.length && crypto.timingSafeEqual(a, b);
}

function requireGoogleOAuth(req, res, next) {
    if (!googleConfig()) return res.status(503).json({ error: "Google sign-in is not configured" });
    return next();
}

function startGoogleSignIn(req, res) {
    const config = googleConfig();
    const state = crypto.randomBytes(32).toString("base64url");
    const cookie = `${state}.${stateSignature(state, config.SESSION_SECRET)}`;
    res.cookie("google_oauth_state", cookie, {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        maxAge: 10 * 60 * 1000,
        path: "/api/auth/google/callback",
    });
    const authorizationUrl = new URL("https://accounts.google.com/o/oauth2/v2/auth");
    authorizationUrl.search = new URLSearchParams({
        client_id: config.GOOGLE_CLIENT_ID,
        redirect_uri: config.callbackUrl,
        response_type: "code",
        scope: "openid email profile",
        state,
        prompt: "select_account",
    }).toString();
    return res.redirect(302, authorizationUrl.toString());
}

async function completeGoogleSignIn(req, res, next) {
    try {
        const config = googleConfig();
        const state = typeof req.query.state === "string" ? req.query.state : "";
        const [cookieState, cookieSignature] = cookieValue(req, "google_oauth_state").split(".");
        res.clearCookie("google_oauth_state", { path: "/api/auth/google/callback" });
        if (!state || !cookieState || !cookieSignature || !safeEqual(state, cookieState) || !safeEqual(cookieSignature, stateSignature(cookieState, config.SESSION_SECRET))) {
            return finishGoogleSignIn(res, { error: "Invalid Google sign-in state. Please try again." });
        }
        if (req.query.error) return finishGoogleSignIn(res, { error: "Google sign-in was cancelled." });
        if (typeof req.query.code !== "string") return finishGoogleSignIn(res, { error: "Google authorization code was missing. Please try again." });

        const tokenResponse = await fetch("https://oauth2.googleapis.com/token", {
            method: "POST",
            headers: { "Content-Type": "application/x-www-form-urlencoded" },
            body: new URLSearchParams({
                code: req.query.code,
                client_id: config.GOOGLE_CLIENT_ID,
                client_secret: config.GOOGLE_CLIENT_SECRET,
                redirect_uri: config.callbackUrl,
                grant_type: "authorization_code",
            }),
        });
        if (!tokenResponse.ok) return finishGoogleSignIn(res, { error: "Google sign-in failed. Please try again." });
        const tokens = await tokenResponse.json();
        const userResponse = await fetch("https://www.googleapis.com/oauth2/v3/userinfo", {
            headers: { Authorization: `Bearer ${tokens.access_token}` },
        });
        if (!userResponse.ok) return finishGoogleSignIn(res, { error: "Could not verify your Google account." });
        const profile = await userResponse.json();
        if (profile.email_verified !== true || typeof profile.sub !== "string" || typeof profile.email !== "string") {
            return finishGoogleSignIn(res, { error: "Your Google account must have a verified email." });
        }

        const result = await loginWithGoogle(profile);
        if (result.banned) return finishGoogleSignIn(res, { error: "This account is not allowed to sign in." });
        return finishGoogleSignIn(res, { user: result.user, token: signToken(result.user.id) });
    } catch (error) {
        return next(error);
    }
}

async function register(req, res, next) {
    try {
        const user = await registerUser(req.body, true);
        setAuthCookie(res, signToken(user.id));
        return res.status(201).json({ user });
    }
    catch (error) {
        if (req.file) fs.unlink(req.file.path, () => {});
        if (error.code === "P2002") {
            return res.status(409).json({
                error: "Username or email already exists"
            });
        }
        return next(error);
    }
}

async function login(req, res, next)
{
    const { identifier, password } = req.body ?? {};

    try{
        const user = await loginUser(identifier, password);

        if (user === undefined)
            return res.status(401).json({
                error: "Invalid username/email or password"
            });
        if (user.status === "BANNED")
            return res.status(403).json({
                error: "This account is not allowed to sign in"
            });
        setAuthCookie(res, signToken(user.id));
        return res.status(200).json({ user });
    }
    catch (error){
        return next(error);
    }
}

async function logout(req, res, next) {
    try {
        const userId = req.user?.id;
        if (!userId) {
            return res.status(401).json({ error: "Unauthorized" });
        }

        clearAuthCookie(res);

        const user = await prisma.user.update({
            where: { id: userId },
            data: { isOnline: false },
        });

        if (!user) {
            return res.status(404).json({ error: "User not found" });
        }
        return res.status(200).json({ message: "Logout successful" });
    } catch (error) {
        return next(error);
    }
}

module.exports = { register, login, logout, requireGoogleOAuth, startGoogleSignIn, completeGoogleSignIn };
