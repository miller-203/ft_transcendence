const crypto = require("crypto");

function hashApiKey(rawKey)
{
    return crypto.createHash("sha256").update(rawKey).digest("hex");
}

function generateApiKey()
{
    const rawKey = "lh_" + crypto.randomBytes(24).toString("hex");
    const prefix = rawKey.slice(0, 11);
    const keyHash = hashApiKey(rawKey);
    return { rawKey, prefix, keyHash };
}

module.exports = { hashApiKey, generateApiKey };