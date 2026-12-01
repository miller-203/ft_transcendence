const { createApiKey, listApiKeys, revokeApiKey } = require("../services/apiKeys.service");

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

async function createKey(req, res, next)
{
    const name = req.body?.name;
    if (typeof name !== "string" || !name.trim() || name.trim().length > 60)
    {
        return res.status(400).json({ error: "Key name must be 1-60 characters" });
    }
    try
    {
        const key = await createApiKey(req.user.id, name.trim());
        return res.status(201).json(key);
    }
    catch (error)
    {
        return next(error);
    }
}

async function getKeys(req, res, next)
{
    try
    {
        const keys = await listApiKeys(req.user.id);
        return res.status(200).json({ keys });
    }
    catch (error)
    {
        return next(error);
    }
}

async function deleteKey(req, res, next)
{
    const { id } = req.params;
    if (!UUID_RE.test(id))
    {
        return res.status(400).json({ error: "Invalid key id" });
    }
    try
    {
        const revoked = await revokeApiKey(id, req.user.id);
        if(!revoked)
        {
            return res.status(404).json({ error: "API key not found" });
        }
        return res.status(200).json({ message: "API key revoked" });
    }
    catch (error)
    {
        return next(error);
    }
}

module.exports = { createKey, getKeys, deleteKey };