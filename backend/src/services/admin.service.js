const { prisma } = require("../config/prisma");

const profileFields = {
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

async function getAdminReports({ page, pageSize }) {
    const reports = await prisma.report.findMany({
        select: reportsFields,
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * pageSize,
        take: pageSize,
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

async function listUsers({ page, pageSize }) {
    const users = await prisma.user.findMany({
        select: userFields,
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * pageSize,
        take: pageSize,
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
    return prisma.user.findUnique({ where: { id: userId }, select: { id: true, status: true, role: true } });
}

async function updateUser(userId, data, actorRole) {
    return prisma.user.updateMany({
        where: {
            id: userId,
            role: actorRole === "MODERATOR" ? "USER" : { not: "ADMIN" },
        },
        data,
    });
}


async function deleteUser(userId) {
    return prisma.user.deleteMany({ where: { id: userId, role: { not: "ADMIN" } } });
}

async function listCourses({ page, pageSize }) {
    return prisma.course.findMany({
        select: {
            id: true,
            title: true,
            level: true,
            teacher: { select: { id: true, username: true } },
            createdAt: true,
        },
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * pageSize,
        take: pageSize,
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

module.exports = { getAdminOverview, getAdminReports, updateReportStatus, listUsers, getUserById, getManagedUser, updateUser, deleteUser, listCourses, getCourseById, updateCourse, deleteCourse };
