const { generateApiKey } = require("../lib/apiKey");
const { createApiKeyRecord, findApiKeysByUser, revokeApiKeyById } = 
require("../repositories/apiKeys.repository");

async function createApiKey(userId, name)
{
    const { rawKey, prefix, keyHash } = generateApiKey();
    const record = await createApiKeyRecord(userId, name, prefix, keyHash);
    return { ...record, apiKey: rawKey };
}

async function listApiKeys(userId)
{
    return findApiKeysByUser(userId);
}

async function revokeApiKey(id, userId)
{
    const result = await revokeApiKeyById(id, userId);
    return result.count > 0;
}

module.exports = { createApiKey, listApiKeys, revokeApiKey };