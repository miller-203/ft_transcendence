const { prisma } = require("../config/prisma");

const profileFields = {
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
    createdAt: true,
    friends: {
        select: {
            user: {
                select: {
                    id: true,
                    username: true,
                    avatar: true,
                },
            },
        },
    },
    courses: {
        select: {
            id: true,
            title: true,
        },
    },
};

const userFields = {
    id: true,
    username: true,
    isOnline: true,
    status: true,
    role: true,
    type: true,
    avatar: true,
    createdAt: true,
};

const reportsFields = {
    id: true,
    reporter: {
        select: {
            username: true,
        },
    },
    reportedUser: {
        select: {
            username: true,
        },
    },
    reason: true,
    details: true,
    status: true,
    createdAt: true,
};

async function getLogins(now = new Date()) {
    const hour = 3600000;
    const start = new Date(now.getTime() - 24 * hour);
    const users = await prisma.user.findMany({
        where: { lastLoginAt: { gte: start, lt: now } },
        select: { lastLoginAt: true },
    });
    const counts = Array(24).fill(0);
    for (const user of users) {
        counts[Math.floor((user.lastLoginAt - start) / hour)]++;
    }
    return { start, counts, total: users.length };
}

async function getAdminOverview() {
    const [totalUsers, totalCourses, totalReports, admins, moderators, teachers, students, activeUsers, bannedUsers/*, activeCourses, bannedCourses*/] = await Promise.all([
        prisma.user.count(),
        prisma.course.count(),
        prisma.report.count(),
        prisma.user.count({ where: { role: "ADMIN" } }),
        prisma.user.count({ where: { role: "MODERATOR" } }),
        prisma.user.count({ where: { type: "TEACHER" } }),
        prisma.user.count({ where: { type: "STUDENT" } }),
        prisma.user.count({ where: { status: "ACTIVE" } }),
        prisma.user.count({ where: { status: "BANNED" } }),
        // prisma.course.count({ where: { status: "ACTIVE" } }),
        // prisma.course.count({ where: { status: "BANNED" } }),
    ]);
    return { totalUsers, totalCourses, totalReports, admins, moderators, teachers, students, activeUsers, bannedUsers/*, activeCourses, bannedCourses*/ };
}

async function getAdminReports({ page, pageSize, includeNext = false }) {
    const reports = await prisma.report.findMany({
        select: reportsFields,
        orderBy: [{ createdAt: "desc" }, { id: "desc" }],
        skip: (page - 1) * pageSize,
        take: includeNext ? pageSize + 1 : pageSize,
    });
    return reports;
}

async function updateReportStatus(reportId, status) {
    try {
        return await prisma.report.update({
            where: { id: reportId },
            data: { status },
            select: { id: true, status: true, updatedAt: true },
        });
    } catch (error) {
        if (error.code === "P2025") return null;
        throw error;
    }
}

async function listUsers({ page, pageSize, includeNext = false }) {
    const users = await prisma.user.findMany({
        select: userFields,
        orderBy: [{ createdAt: "desc" }, { id: "desc" }],
        skip: (page - 1) * pageSize,
        take: includeNext ? pageSize + 1 : pageSize,
    });
    return users;
}

async function getUserById(userId) {
    return prisma.user.findUnique({
        where: { id: userId },
        select: profileFields,
    });
}

async function getManagedUser(userId) {
    return prisma.user.findUnique({ where: { id: userId }, select: { ...userFields, firstName: true, lastName: true, bio: true } });
}

async function updateUser(userId, data, actorRole) {
    return prisma.user.updateMany({
        where: {
            id: userId,
            role: actorRole === "MODERATOR" ? "USER" : { not: "ADMIN" },
        },
        data: data.status === "BANNED" ? { ...data, isOnline: false } : data,
    });
}


async function deleteUser(userId) {
    // A failed final delete (including a concurrent promotion) rolls back all cleanup.
    await prisma.$transaction([
        prisma.account.deleteMany({ where: { userId } }),
        prisma.friend.deleteMany({ where: { OR: [{ userId }, { friendId: userId }] } }),
        prisma.report.deleteMany({ where: { OR: [{ reporterId: userId }, { reportedUserId: userId }] } }),
        prisma.course.deleteMany({ where: { teacherId: userId } }),
        prisma.user.delete({ where: { id: userId, role: { not: "ADMIN" } } }),
    ]);
}

async function listCourses({ page, pageSize, includeNext = false }) {
    return prisma.course.findMany({
        select: {
            id: true,
            title: true,
            level: true,
            teacher: { select: { id: true, username: true } },
            createdAt: true,
        },
        orderBy: [{ createdAt: "desc" }, { id: "desc" }],
        skip: (page - 1) * pageSize,
        take: includeNext ? pageSize + 1 : pageSize,
    });
}

async function getCourseById(courseId) {
    return prisma.course.findUnique({
        where: { id: courseId },
        select: {
            id: true,
            title: true,
            level: true,
            teacher: { select: { id: true, username: true } },
            createdAt: true,
            updatedAt: true,
        },
    });
}

async function updateCourse(courseId, data) {
    try {
        return await prisma.course.update({ where: { id: courseId }, data, select: { id: true, title: true, level: true, updatedAt: true } });
    } catch (error) {
        if (error.code === "P2025") return null;
        throw error;
    }
}

async function deleteCourse(courseId) {
    return prisma.course.deleteMany({ where: { id: courseId } });
}

module.exports = { getLogins, getAdminOverview, getAdminReports, updateReportStatus, listUsers, getUserById, getManagedUser, updateUser, deleteUser, listCourses, getCourseById, updateCourse, deleteCourse };
