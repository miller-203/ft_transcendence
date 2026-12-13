const { prisma } = require("../config/prisma");

const publicUserSelect = {
    id: true,
    firstName: true,
    lastName: true,
    username: true,
    bio: true,
    avatar: true,
    email: true,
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
        where: { id: Number(userId) },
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
        where: { id: Number(userId) }
    });
    if (!user) return undefined;

    const friend = await prisma.user.findUnique({
        where: { id: Number(friendId) }
    });
    if (!friend) return undefined;

    await prisma.friend.upsert({
        where: { userId_friendId: { userId: Number(userId), friendId: Number(friendId) } },
        create: {
            userId: Number(userId),
            friendId: Number(friendId)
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
        where: { id: Number(userId) }
    });
    if (!user) return undefined;

    const friend = await prisma.user.findUnique({
        where: { id: Number(friendId) }
    });
    if (!friend) return undefined;

    await prisma.friend.deleteMany({
        where: {
            userId: Number(userId),
            friendId: Number(friendId)
        }
    });

    return toPublicUser({
        id: user.id, firstName: user.firstName, lastName: user.lastName,
        username: user.username, email: user.email, status: user.status,
        type: user.type, role: user.role,
    });
}

async function getAllUsersService({ page, limit }) {
    const users = await prisma.user.findMany({
        select: { ...publicUserSelect, createdAt: true },
        skip: (page - 1) * limit,
        take: limit,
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
        where: { id: Number(userId) }
    });
    if (!user) return undefined;

    const allowedFields = ["firstName", "lastName", "username", "bio", "avatar", "email"];
    const data = Object.fromEntries(allowedFields
        .filter((field) => typeof profileData?.[field] === "string")
        .map((field) => [field, profileData[field].trim()]));
    if (Object.keys(data).length === 0) return undefined;

    const updatedUser = await prisma.user.update({
        where: { id: Number(userId) },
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
    if (!user || !(await bcrypt.compare(oldPassword + process.env.PasswordSalt, user.password))) return undefined;

    const updatedUser = await prisma.user.update({
        where: { id: Number(userId) },
        data: { password: newPassword + process.env.PasswordSalt }
    });

    return toPublicUser(updatedUser);
}

module.exports = {getUserProfile, getUserFriend, addFriend, removeFriend, getAllUsersService, changeRole, deleteAccount, editProfile,createReportById, updateUserPassword};
