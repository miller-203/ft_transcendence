const passport = require("passport");
const GoogleStrategy = require("passport-google-oauth20").Strategy;
const { loginWithGoogle } = require("../services/auth.service");

const { GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, GOOGLE_CALLBACK_URL } = process.env;
const configured = Boolean(GOOGLE_CLIENT_ID && GOOGLE_CLIENT_SECRET && GOOGLE_CALLBACK_URL &&
    process.env.SESSION_SECRET?.length >= 32);

if (configured) {
    passport.use("google", new GoogleStrategy({
        clientID: GOOGLE_CLIENT_ID,
        clientSecret: GOOGLE_CLIENT_SECRET,
        callbackURL: GOOGLE_CALLBACK_URL,
        passReqToCallback: false,
    }, async (_accessToken, _refreshToken, profile, done) => {
        try {
            const email = profile.emails?.[0]?.value;
            if (profile._json?.email_verified !== true || !email) {
                return done(null, false, { message: "Your Google account must have a verified email." });
            }

            const result = await loginWithGoogle({
                sub: profile.id,
                email,
                name: profile.displayName,
                picture: profile.photos?.[0]?.value,
            });
            if (result.banned) return done(null, false, { message: "This account is not allowed to sign in." });
            if (result.linkRequired) return done(null, false, { message: "An account already uses this email. Sign in with your password instead." });
            return done(null, result.user);
        } catch (error) {
            return done(error);
        }
    }));
}

module.exports = { passport, googleOAuthConfigured: configured };
