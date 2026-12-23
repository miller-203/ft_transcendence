const { hashApiKey } = require("../lib/apiKey");
const { findActiveApiKeyByHash, touchApiKeyLastUsed } = require("../repositories/apiKeys.repository");

async function requireApiKey(req, res, next)
{
    const rawKey = req.get("x-api-key");
    if (typeof rawKey !== "string" || !rawKey.trim())
    {
        return res.status(401).json({ error: "API key required" });
    }
    try
    {
        const keyHash = hashApiKey(rawKey.trim());
        const record = await findActiveApiKeyByHash(keyHash);
        if (!record)
        {
            return res.status(401).json({ error: "Invalid or revoked API Key" });
        }
        if (record.user.status === "BANNED")
        {
            return res.status(403).json({ error: "Forbidden" });
        }
        const usage = await touchApiKeyLastUsed(record.id);
        if (usage.count === 0) {
            return res.status(401).json({ error: "Invalid or revoked API Key" });
        }
        req.user = record.user;
        req.apiKeyId = record.id;
        return next();
    }
    catch (error)
    {
        return next(error);
    }
}

module.exports = { requireApiKey };
