const { prisma } = require("../config/prisma");

async function createApiKeyRecord(userId, name, prefix, keyHash)
{
    return prisma.apiKey.create({
        data: { userId, name, prefix, keyHash },
        select: { id: true, name: true, prefix: true, createdAt: true }
    });
}

async function findApiKeysByUser(userId)
{
    return prisma.apiKey.findMany({
        where: { userId, revokedAt: null },
        orderBy: { createdAt: "desc" },
        select: { id: true, name: true, prefix: true, lastUsedAt: true, createdAt: true }
    });
}

async function revokeApiKeyById(id, userId)
{
    return prisma.apiKey.updateMany({
        where: { id, userId, revokedAt: null },
        data: { revokedAt: new Date() }
    });
}

async function findActiveApiKeyByHash(keyHash)
{
    return prisma.apiKey.findFirst({
        where: { keyHash, revokedAt: null },
        include: { user: { select: { id: true, status: true, role: true, type: true } } }
    });
}

async function touchApiKeyLastUsed(id)
{
    return prisma.apiKey.updateMany({
        where: { id },
        data: { lastUsedAt: new Date() }
    })
}

module.exports = {
    createApiKeyRecord,
    findApiKeysByUser,
    revokeApiKeyById,
    findActiveApiKeyByHash,
    touchApiKeyLastUsed
};