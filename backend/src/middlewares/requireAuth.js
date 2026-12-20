const { prisma } = require("../config/prisma");
const { verifyToken } = require("../lib/jwt");
const { readAuthCookie, isTrustedOrigin } = require("../lib/authCookie");

function getBearerToken(req) {
    const [scheme, token, ...extra] = (req.get("Authorization") || "").split(" ");
    return scheme === "Bearer" && token && extra.length === 0 ? token : "";
}

async function requireAuth(req, res, next) {
    const bearer = getBearerToken(req);
    const token = bearer || readAuthCookie(req);
    if (!token) return res.status(401).json({ error: "Unauthorized" });

    const origin = req.get("Origin");
    if (!bearer && origin && !["GET", "HEAD", "OPTIONS"].includes(req.method) && !isTrustedOrigin(req)) {
        return res.status(403).json({ error: "Request origin is not allowed" });
    }

    let userId;
    try {
        ({ userId } = verifyToken(token));
    } catch {
        return res.status(401).json({ error: "Unauthorized" });
    }
    try {
        const user = await prisma.user.findUnique({ where: { id: userId }, select: { id: true, status: true, role: true, type: true } });
        if (!user) return res.status(401).json({ error: "Unauthorized" });
        if (user.status === "BANNED") return res.status(403).json({ error: "Forbidden" });
        req.user = user;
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
