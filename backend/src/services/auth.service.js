const bcrypt = require("bcrypt");
const { prisma } = require("../config/prisma");

const publicUserSelect = {
    id: true,
    firstName: true,
    lastName: true,
    username: true,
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

async function registerUser({ firstName, lastName, username, email, password }) {
    const passwordHash = await bcrypt.hash(password, 12);
    const user = await prisma.user.create({
        data: { firstName, lastName, username, email, password: passwordHash },
        select: publicUserSelect,
    });

    return toPublicUser(user);
}

async function loginUser(identifier, password) {
    const user = await prisma.user.findFirst({
        where: { OR: [{ email: identifier }, { username: identifier }] },
    });

    if (!user || !(await bcrypt.compare(password, user.password))) return undefined;
    return toPublicUser({
        id: user.id,
        firstName: user.firstName,
        lastName: user.lastName,
        username: user.username,
        email: user.email,
        status: user.status,
        type: user.type,
        role: user.role,
    });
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
            id: Number(friendId),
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

module.exports = { registerUser, loginUser, getUserProfile, getUserFriend, addFriend, removeFriend};
