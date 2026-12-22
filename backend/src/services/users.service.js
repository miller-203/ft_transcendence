const { prisma } = require("../config/prisma");
const bcrypt = require("bcrypt");

const publicUserSelect = {
    id: true,
    firstName: true,
    lastName: true,
    username: true,
    bio: true,
    avatar: true,
    isOnline: true,
    status: true,
    type: true,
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
        username: user.username, status: user.status, type: user.type,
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
        username: user.username, status: user.status, type: user.type,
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

async function changeType(userId, newType) {
    const user = await prisma.user.findUnique({
        where: { id: userId }
    });
    if (!user) return undefined;

    const updatedUser = await prisma.user.update({
        where: { id: userId },
        data: { type: newType },
        select: publicUserSelect,
    });
    return toPublicUser(updatedUser);
}

async function deleteAccount(userId) {
    const result = await prisma.user.deleteMany({ where: { id: userId } });
    return result.count > 0;
}

async function editProfile(userId, profileData) {
    const user = await prisma.user.findUnique({
        where: { id: userId }
    });
    if (!user) return undefined;

    const allowedFields = ["firstName", "lastName", "username", "bio", "avatar"];
    const data = Object.fromEntries(allowedFields
        .filter((field) => typeof profileData?.[field] === "string")
        .map((field) => [field, profileData[field].trim()]));
    if (["STUDENT", "TEACHER"].includes(profileData?.type)) {
        data.type = profileData.type;
    }
    if (Object.keys(data).length === 0) return undefined;

    const updatedUser = await prisma.user.update({
        where: { id: userId },
        data,
        select: { ...publicUserSelect, createdAt: true },
    });

    return toPublicUser(updatedUser);
}

async function updateUserPassword(userId, oldPassword, newPassword) {
    const user = await prisma.user.findUnique({
        where: { id: userId }
    });
    if (!user || !(await bcrypt.compare(oldPassword, user.password))) return undefined;

    const passwordHash = await bcrypt.hash(newPassword, 12);
    await prisma.user.update({
        where: { id: userId },
        data: { password: passwordHash }
    });

    return true;
}


const { getUserAvatar, updateUserAvatar } = require("../repositories/users.repository");
const { avatarPath } = require("../middlewares/uploadAvatar.middleware");
const fs = require("fs/promises");
const path = require("path");

async function uploadUserAvatar(userId, file)
{
    let user;
    let updatedUser;
    const newAvatar = `/api/avatars/${file.filename}`;

    try {

        user = await getUserAvatar(userId);

        if (user)
            updatedUser = await updateUserAvatar(userId, newAvatar);

    } catch (error) {

        try {
            await fs.unlink(file.path);
        } catch (unlinkError) {
            if (unlinkError.code !== "ENOENT")
                console.error("File cleanup failed:", unlinkError);
        }
        throw error;
    }

    if (!user)
    {
        await fs.unlink(file.path);
        return null;
    }

    const oldAvatar = user.avatar;

    const avatarPattern = /^\/api\/avatars\/([a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}(?:\.(?:png|jpg|jpeg))?)$/i;

    const match = oldAvatar?.match(avatarPattern);

    if (match)
    {
        const oldFilePath = path.join(avatarPath, match[1]);

        try {
            await fs.unlink(oldFilePath);
        } catch (error) {
            if (error.code !== "ENOENT")
                console.error("Avatar cleanup failed:", error);
        }
    }

    return updatedUser;
}

module.exports = {getUserProfile, getUserFriend, addFriend, removeFriend, getAllUsersService, changeType, deleteAccount, editProfile, updateUserPassword, uploadUserAvatar};
