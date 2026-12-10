const { prisma } = require("../config/prisma");
const { verifyToken } = require("../lib/jwt");
const { readAuthCookie, isTrustedOrigin } = require("../lib/authCookie");

async function requireAuth(req, res, next) {

    const authorization = req.get("Authorization") || "";
    const [scheme, token, extra] = authorization.split(" ");
    const bearerToken = scheme === "Bearer" && token && !extra ? token : "";
    const cookieToken = readAuthCookie(req);
    const authToken = bearerToken || cookieToken;
    if (!authToken) {
        return res.status(401).json({ error: "Unauthorized" });
    }

    if (!bearerToken && req.get("Origin") && !["GET", "HEAD", "OPTIONS"].includes(req.method) && !isTrustedOrigin(req)) {
        return res.status(403).json({ error: "Request origin is not allowed" });
    }

    let userId;
    try {
        ({ userId } = verifyToken(authToken));
    } catch {
        return res.status(401).json({ error: "Unauthorized" });
    }

    try {
        const user = await prisma.user.findUnique({
            where: { id: userId },
            select: { id: true, status: true, role: true, type: true },
        });
        if (!user)
        {
            return res.status(401).json({
                error: "Unauthorized"
            });
        }
        if (user.status === "BANNED") {
            return res.status(403).json({ error: "Forbidden" });
        }
        req.user = user;
        return next();
    }
    catch (error){
        return next(error);
    }
}

function requireAdmin(req, res, next) {
    if (req.user?.role !== "ADMIN") {
        return res.status(403).json({ error: "Forbidden" });
    }
    return next();
}

function authorize(...allowedRoles) {
    return (req, res, next) => {
        if (!req.user || !allowedRoles.includes(req.user?.role)) {
            return res.status(403).json({
                error: "Forbidden: insufficient permissions"
            });
        }

        next();
    };
}

module.exports = { requireAuth, requireAdmin, authorize };
