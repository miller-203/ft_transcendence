const { prisma } = require("../config/prisma");

const ONLINE_WINDOW_MS = 40_000;

async function heartbeat(userId, now = new Date()) {
    return prisma.user.updateMany({
        where: { id: userId, status: "ACTIVE" },
        data: { isOnline: true, lastSeenAt: now },
    });
}

async function expireInactiveUsers(now = new Date()) {
    const inactiveBefore = new Date(now.getTime() - ONLINE_WINDOW_MS);
    return prisma.user.updateMany({
        where: {
            isOnline: true,
            OR: [{ lastSeenAt: null }, { lastSeenAt: { lt: inactiveBefore } }],
        },
        data: { isOnline: false },
    });
}

module.exports = { heartbeat, expireInactiveUsers };
