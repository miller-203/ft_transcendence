const express = require("express");
const passport = require("passport");
const authRouter = express.Router();
const {
    register,
    login,
    requireGoogleOAuth,
    completeGoogleSignIn,
} = require("../controllers/auth.controller");
const { validateRegister } = require("../validators/validateRegistration");
const { validateLogin } = require("../validators/validateLogin");
const { loginLimiter, registerLimiter } = require("../middlewares/authRateLimiter");

authRouter.post("/register", registerLimiter, validateRegister, register);
authRouter.post("/login", loginLimiter, validateLogin, login);
authRouter.get("/google", requireGoogleOAuth, passport.authenticate("google", {
    scope: ["profile", "email"],
    state: true,
}));
authRouter.get("/google/callback", requireGoogleOAuth, completeGoogleSignIn);

module.exports = authRouter;
