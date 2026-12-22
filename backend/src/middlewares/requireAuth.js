const { prisma } = require("../config/prisma");
const { verifyToken } = require("../lib/jwt");
const { readAuthCookie } = require("../lib/authCookie");

function getBearerToken(req) {
    const [scheme, token, ...extra] = (req.get("Authorization") || "").split(" ");
    return scheme === "Bearer" && token && extra.length === 0 ? token : "";
}

async function requireAuth(req, res, next) {
    const bearer = getBearerToken(req);
    const token = bearer || readAuthCookie(req);
    if (!token) return res.status(401).json({ error: "Unauthorized" });

    let userId;
    let tokenVersion;
    try {
        ({ userId, tokenVersion } = verifyToken(token));
    } catch {
        return res.status(401).json({ error: "Unauthorized" });
    }
    try {
        const user = await prisma.user.findUnique({ where: { id: userId }, select: { id: true, status: true, role: true, type: true, tokenVersion: true } });
        if (!user) return res.status(401).json({ error: "Unauthorized" });
        if (user.tokenVersion !== tokenVersion) return res.status(401).json({ error: "Unauthorized" });
        if (user.status === "BANNED") return res.status(403).json({ error: "Forbidden" });
        req.user = { id: user.id, status: user.status, role: user.role, type: user.type };
        return next();
    } catch (error) {
        return next(error);
    }
}

function authorize(...allowedRoles) {
    return (req, res, next) => {
        if (!req.user || !allowedRoles.includes(req.user.role)) {
            return res.status(403).json({ error: "Forbidden: insufficient permissions" });
        }
        return next();
    };
}


module.exports = { requireAuth, authorize };
