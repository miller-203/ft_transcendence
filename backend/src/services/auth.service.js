const bcrypt = require("bcrypt");
const crypto = require("crypto");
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
    const passwordHash = await bcrypt.hash(password + process.env.PasswordSalt, 12);
    const user = await prisma.user.create({
        data: { firstName, lastName, username, bio, avatar, email, password: passwordHash, isOnline: true, status: "ACTIVE", role: "USER", type },
        select: publicUserSelect,
    });

    return toPublicUser(user);
}

async function loginUser(identifier, password) {
    const user = await prisma.user.findFirst({
        where: { OR: [{ email: identifier }, { username: identifier }] },
    });

    if (!user || !(await bcrypt.compare(password + process.env.PasswordSalt, user.password))) return undefined;
    return toPublicUser({
        id: user.id,
        firstName: user.firstName,
        lastName: user.lastName,
        username: user.username,
        bio: user.bio,
        avatar: user.avatar,
        email: user.email,
        status: user.status,
        isOnline: user.isOnline,
        role: user.role,
        type: user.type,
    });
}

async function loginWithGoogle(profile) {
    const email = profile.email.toLowerCase();
    const providerAccountId = profile.sub;
    const existingAccount = await prisma.account.findUnique({
        where: { provider_providerAccountId: { provider: "google", providerAccountId } },
        include: { user: true },
    });

    if (existingAccount) {
        if (existingAccount.user.status === "BANNED") return { banned: true };
        return { user: toPublicUser(existingAccount.user) };
    }

    let user = await prisma.user.findUnique({ where: { email } });
    if (user?.status === "BANNED") return { banned: true };

    if (!user) {
        const fullName = (profile.name || email.split("@")[0]).trim().split(/\s+/);
        const firstName = (fullName.shift() || "Google").slice(0, 100);
        const lastName = (fullName.join(" ") || "User").slice(0, 100);
        const baseUsername = `${firstName.toLowerCase()}${lastName.toLowerCase()}`.replace(/[^a-z0-9]/g, "").slice(0, 20);
        const password = await bcrypt.hash(crypto.randomBytes(32).toString("hex") + process.env.PasswordSalt, 12);
        user = await prisma.user.create({
            data: {
                id: crypto.randomUUID(),
                firstName,
                lastName,
                username: baseUsername,
                email,
                password,
                avatar: profile.picture || null,
                isOnline: true,
                status: "ACTIVE",
                role: "USER",
                type: "STUDENT",
            },
        });
    }

    await prisma.account.create({
        data: { provider: "google", providerAccountId, userId: user.id },
    });
    return { user: toPublicUser(user) };
}

module.exports = { registerUser, loginUser, loginWithGoogle };
