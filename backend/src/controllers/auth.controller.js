const fs = require("fs");
const { registerUser, loginUser } = require("../services/auth.service");
const { signToken } = require("../lib/jwt");
const { setAuthCookie, clearAuthCookie } = require("../lib/authCookie");
const { prisma } = require("../config/prisma");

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
        const { tokenVersion, ...publicUser } = user;
        setAuthCookie(res, signToken(user.id, tokenVersion));
        return res.status(200).json({ user: publicUser });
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
            data: { isOnline: false, lastSeenAt: null, tokenVersion: { increment: 1 } },
        });

        if (!user) {
            return res.status(404).json({ error: "User not found" });
        }
        return res.status(200).json({ message: "Logout successful" });
    } catch (error) {
        return next(error);
    }
}

module.exports = { register, login, logout };
