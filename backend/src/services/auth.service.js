const bcrypt = require("bcrypt");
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
    role: true,
    type: true,
};

function toPublicUser(user) {
    return {
        ...user,
        name: `${user.firstName} ${user.lastName}`,
    };
}

async function registerUser({ firstName, lastName, username, bio = null, avatar = "/avatars/avatar-1.svg", email, password, type }, signedIn = false) {
    const passwordHash = await bcrypt.hash(password, 12);
    const defaultAvatar = avatar || "/avatars/avatar-1.svg";
    const user = await prisma.user.create({
        data: { firstName, lastName, username, bio, avatar: defaultAvatar, email, password: passwordHash, isOnline: signedIn, lastSeenAt: signedIn ? new Date() : null, status: "ACTIVE", role: "USER", type },
        select: publicUserSelect,
    });

    return toPublicUser(user);
}

async function loginUser(identifier, password) {
    const user = await prisma.user.findFirst({
        where: { OR: [{ email: identifier }, { username: identifier }] },
    });

    if (!user || !(await bcrypt.compare(password, user.password))) return undefined;
    if (user.status === "BANNED") return { status: user.status };
    return markOnline(user.id);
}

async function markOnline(id) {
    const user = await prisma.user.update({
        where: { id },
        data: { isOnline: true, lastLoginAt: new Date(), lastSeenAt: new Date() },
        select: publicUserSelect,
    });
    return toPublicUser(user);
}

module.exports = { registerUser, loginUser };
