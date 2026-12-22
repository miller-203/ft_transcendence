const jwt = require("jsonwebtoken");

const TOKEN_TTL = "1h";

function getSecret() {
    const secret = process.env.JWT_SECRET;
    if (typeof secret === "string" && Buffer.byteLength(secret, "utf8") >= 32) return secret;
    throw new Error("JWT_SECRET must be set to at least 32 characters");
}

function signToken(userId, tokenVersion = 0) {
    return jwt.sign({ ver: tokenVersion }, getSecret(), {
        algorithm: "HS256",
        subject: String(userId),
        expiresIn: TOKEN_TTL,
    });
}

function verifyToken(token) {
    const payload = jwt.verify(token, getSecret(), { algorithms: ["HS256"] });
    if (!payload || typeof payload !== "object" || typeof payload.sub !== "string" || !payload.sub) {
        throw new jwt.JsonWebTokenError("Invalid token subject");
    }
    return { userId: payload.sub, tokenVersion: Number.isInteger(payload.ver) ? payload.ver : 0 };
}

module.exports = { signToken, verifyToken };
