const { prisma } = require("../config/prisma");

const publicUserSelect = {
    id: true,
    firstName: true,
    lastName: true,
    username: true,
    bio: true,
    avatar: true,
    email: true,
    isOnline: true,
    status: true,
    type: true,
    role: true,
};

function toPublicUser(user) {
    return {
        ...user,
        name: `${user.firstName} ${user.lastName}`,
    };
}

async function getUserProfile(userId) {
    const user = await prisma.user.findUnique({
        where: { id: userId },
        select: { ...publicUserSelect, createdAt: true },
    });

    return user ? toPublicUser(user) : undefined;
}

async function getUserFriend(friendId) {
    const user = await prisma.user.findUnique({
        where: {
            id: friendId,
        },
        select: {
            id: true,
            friends: {
                select: { friend: { select: publicUserSelect } },
            }
        }
    });

    return user ? user.friends.map(f => toPublicUser(f.friend)) : undefined;
}

async function addFriend(userId, friendId) {
    const user = await prisma.user.findUnique({
        where: { id: userId }
    });
    if (!user) return undefined;

    const friend = await prisma.user.findUnique({
        where: { id: friendId }
    });
    if (!friend) return undefined;

    await prisma.friend.upsert({
        where: { userId_friendId: { userId: userId, friendId: friendId } },
        create: {
            userId: userId,
            friendId: friendId
        },
        update: {},
    });

    return toPublicUser({
        id: user.id, firstName: user.firstName, lastName: user.lastName,
        username: user.username, email: user.email, status: user.status,
        type: user.type, role: user.role,
    });
}

async function removeFriend(userId, friendId) {
    const user = await prisma.user.findUnique({
        where: { id: userId }
    });
    if (!user) return undefined;

    const friend = await prisma.user.findUnique({
        where: { id: friendId }
    });
    if (!friend) return undefined;

    await prisma.friend.deleteMany({
        where: {
            userId: userId,
            friendId: friendId
        }
    });

    return toPublicUser({
        id: user.id, firstName: user.firstName, lastName: user.lastName,
        username: user.username, email: user.email, status: user.status,
        type: user.type, role: user.role,
    });
}

async function getAllUsersService({ page = 1, limit = 50 }) {
    const p = Math.max(1, Number(page) || 1);
    const l = Math.min(50, Math.max(1, Number(limit) || 50));
    const users = await prisma.user.findMany({
        select: { ...publicUserSelect, createdAt: true },
        skip: (p - 1) * l,
        take: l,
    });

    return users.map(user => toPublicUser(user));
}

async function changeRole(userId, newRole) {
    const user = await prisma.user.findUnique({
        where: { id: Number(userId) }
    });
    if (!user) return undefined;

    const updatedUser = await prisma.user.update({
        where: { id: Number(userId) },
        data: { role: newRole }
    });
}

async function deleteAccount(userId) {
    const user = await prisma.user.findUnique({
        where: { id: Number(userId) }
    });
    if (!user) return undefined;

    await prisma.user.delete({
        where: { id: Number(userId) }
    });
}

async function editProfile(userId, profileData) {
    const user = await prisma.user.findUnique({
        where: { id: userId }
    });
    if (!user) return undefined;

    const allowedFields = ["firstName", "lastName", "username", "bio", "avatar", "email"];
    const data = Object.fromEntries(allowedFields
        .filter((field) => typeof profileData?.[field] === "string")
        .map((field) => [field, profileData[field].trim()]));
    if (["STUDENT", "TEACHER"].includes(profileData?.type)) {
        data.type = profileData.type;
    }
    if (Object.keys(data).length === 0) return undefined;

    const updatedUser = await prisma.user.update({
        where: { id: userId },
        data
    });

    return toPublicUser(updatedUser);
}

async function createReportById(reporterId, reportedId, reason, details="") {
    const reporter = await prisma.user.findUnique({
        where: { id: Number(reporterId) }
    });
    if (!reporter) return undefined;

    const reported = await prisma.user.findUnique({
        where: { id: Number(reportedId) }
    });
    if (!reported) return undefined;

    const report = await prisma.report.create({
        data: {
            reporterId: Number(reporterId),
            reportedId: Number(reportedId),
            reason: reason.trim(),
            details: details.trim(),
            status: "PENDING"
        }
    });

    return report;
}

async function updateUserPassword(userId, oldPassword, newPassword) {
    const user = await prisma.user.findUnique({
        where: { id: Number(userId) }
    });
    if (!user || !(await bcrypt.compare(oldPassword, user.password))) return undefined;

    const updatedUser = await prisma.user.update({
        where: { id: Number(userId) },
        data: { password: newPassword }
    });

    return toPublicUser(updatedUser);
}

module.exports = {getUserProfile, getUserFriend, addFriend, removeFriend, getAllUsersService, changeRole, deleteAccount, editProfile,createReportById, updateUserPassword};
