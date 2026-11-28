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

async function registerUser({ firstName, lastName, username, bio = null, avatar = null, email, password, type }) {
    const passwordHash = await bcrypt.hash(password, 12);
    const user = await prisma.user.create({
        data: { firstName, lastName, username, bio, avatar, email, password: passwordHash, status: "ACTIVE", role: "USER", type },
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
        bio: user.bio,
        avatar: user.avatar,
        email: user.email,
        status: user.status,
        role: user.role,
        type: user.type,
    });
}

module.exports = { registerUser, loginUser };
