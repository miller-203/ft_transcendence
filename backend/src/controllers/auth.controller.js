const fs = require("fs");
const { registerUser, loginUser } = require("../services/auth.service");
const { passport, googleOAuthConfigured } = require("../config/googlePassport");
const { signToken } = require("../lib/jwt");
const { setAuthCookie, clearAuthCookie, secureCookie } = require("../lib/authCookie");
const { startGoogleOAuth, consumeGoogleOAuthState } = require("../lib/googleOAuthState");
const { prisma } = require("../config/prisma");

function frontendCallbackUrl() {
    const frontendOrigin = (process.env.FRONTEND_URL).split(",")[0].trim();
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

function requireGoogleOAuth(req, res, next) {
    if (!googleOAuthConfigured) return res.status(503).json({ error: "Google sign-in is not configured" });
    return next();
}

function startGoogleSignIn(req, res, next) {
    const state = startGoogleOAuth(res, secureCookie);
    return passport.authenticate("google", {
        session: false,
        scope: ["email", "profile"],
        state,
        prompt: "select_account",
    })(req, res, next);
}

function completeGoogleSignIn(req, res, next) {
    try {
        if (!consumeGoogleOAuthState(req, res)) {
            return finishGoogleSignIn(res, { error: "Invalid Google sign-in state. Please try again." });
        }
        if (req.query.error) return finishGoogleSignIn(res, { error: "Google sign-in was cancelled." });
        return passport.authenticate("google", { session: false }, (error, user, info) => {
            if (error) return next(error);
            if (!user) return finishGoogleSignIn(res, { error: info?.message || "Google sign-in failed. Please try again." });
            return finishGoogleSignIn(res, { user, token: signToken(user.id) });
        })(req, res, next);
    } catch (error) {
        return next(error);
    }
}

async function register(req, res, next) {
    try {
        const user = await registerUser({ ...req.body, type: "STUDENT" }, true);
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
            data: { isOnline: false, lastSeenAt: null },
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
