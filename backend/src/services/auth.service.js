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

async function registerUser({ firstName, lastName, username, bio = null, avatar = null, email, password, type }, signedIn = false) {
    const passwordHash = await bcrypt.hash(password, 12);
    const user = await prisma.user.create({
        data: { firstName, lastName, username, bio, avatar, email, password: passwordHash, isOnline: signedIn, lastSeenAt: signedIn ? new Date() : null, status: "ACTIVE", role: "USER", type },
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

async function loginWithGoogle(profile) {
    const email = profile.email.toLowerCase();
    const providerAccountId = profile.sub;
    const existingAccount = await prisma.account.findUnique({
        where: { provider_providerAccountId: { provider: "google", providerAccountId } },
        include: { user: true },
    });

    if (existingAccount) {
        if (existingAccount.user.status === "BANNED") return { banned: true };
        return { user: await markOnline(existingAccount.user.id) };
    }

    let user = await prisma.user.findUnique({ where: { email } });
    if (user?.status === "BANNED") return { banned: true };
    if (user) return { linkRequired: true };

    const fullName = (profile.name || email.split("@")[0]).trim().split(/\s+/);
    const firstName = (fullName.shift() || "Google").slice(0, 100);
    const lastName = (fullName.join(" ") || "User").slice(0, 100);
    const baseUsername = `${firstName.toLowerCase()}${lastName.toLowerCase()}`.replace(/[^a-z0-9]/g, "").slice(0, 20);
    const password = await bcrypt.hash(crypto.randomBytes(32).toString("hex"), 12);
    user = await prisma.user.create({
        data: {
            id: crypto.randomUUID(),
            firstName,
            lastName,
            username: baseUsername,
            email,
            password,
            avatar: profile.picture || null,
            status: "ACTIVE",
            role: "USER",
            type: "STUDENT",
        },
    });

    await prisma.account.create({
        data: { provider: "google", providerAccountId, userId: user.id },
    });
    return { user: await markOnline(user.id) };
}

module.exports = { registerUser, loginUser, loginWithGoogle };
