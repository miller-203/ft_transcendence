const express = require("express");
const authRouter = express.Router();
const {
    register,
    login,
    logout,
    requireGoogleOAuth,
    startGoogleSignIn,
    completeGoogleSignIn,
} = require("../controllers/auth.controller");
const { validateRegister } = require("../validators/validateRegistration");
const { validateLogin } = require("../validators/validateLogin");
const { loginLimiter, registerLimiter, logoutLimiter } = require("../middlewares/authRateLimiter");
const { avatarUpload, validateAvatarContent } = require("../middlewares/upload.middleware");
const { requireAuth } = require("../middlewares/requireAuth");
const { requireTrustedOrigin } = require("../lib/authCookie");

authRouter.post("/register", requireTrustedOrigin, registerLimiter, avatarUpload.single("avatar"), validateAvatarContent, validateRegister, register);
authRouter.post("/login", requireTrustedOrigin, loginLimiter, validateLogin, login);
authRouter.get("/verify", requireAuth, (req, res) => res.status(200).json({ valid: true }));
authRouter.post("/logout", logoutLimiter, requireAuth, logout);
authRouter.get("/google", requireGoogleOAuth, startGoogleSignIn);
authRouter.get("/google/callback", requireGoogleOAuth, completeGoogleSignIn);

module.exports = { authRouter };
