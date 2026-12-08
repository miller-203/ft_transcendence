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

authRouter.post("/register", registerLimiter, avatarUpload.single("avatar"), validateAvatarContent, validateRegister, register);
authRouter.post("/login", loginLimiter, validateLogin, login);
authRouter.post("/logout", logoutLimiter, logout);
authRouter.get("/google", requireGoogleOAuth, startGoogleSignIn);
authRouter.get("/google/callback", requireGoogleOAuth, completeGoogleSignIn);

module.exports = { authRouter };
