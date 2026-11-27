const { prisma } = require("../config/prisma");

const userFields = {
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
            id: true,
            firstName: true,
            lastName: true,
            username: true,
            avatar: true,
        },
    },
    courses: {
        select: {
            id: true,
            name: true,
            description: true,
            status: true,
        },
    },
};

const reportsFields = {
    id: true,
    reporter: {
        select: {
            id: true,
            firstName: true,
            lastName: true,
            username: true,
            avatar: true,
        },
    },
    reportedUser: {
        select: {
            id: true,
            firstName: true,
            lastName: true,
            username: true,
            avatar: true,
        },
    },
    reason: true,
    details: true,
    status: true,
    createdAt: true,
};

async function getAdminOverview() {
    const [totalUsers, totalCourses, totalReports, admins, moderators, teachers, students, activeUsers, bannedUsers, activeCourses, bannedCourses] = await Promise.all([
        prisma.user.count(),
        prisma.course.count(),
        prisma.report.count(),
        prisma.user.count({ where: { role: "ADMIN" } }),
        prisma.user.count({ where: { role: "MODERATOR" } }),
        prisma.user.count({ where: { role: "TEACHER" } }),
        prisma.user.count({ where: { role: "STUDENT" } }),
        prisma.user.count({ where: { status: "ACTIVE" } }),
        prisma.user.count({ where: { status: "BANNED" } }),
        prisma.course.count({ where: { status: "ACTIVE" } }),
        prisma.course.count({ where: { status: "BANNED" } }),
    ]);
    return { totalUsers, totalCourses, totalReports, admins, moderators, teachers, students, activeUsers, bannedUsers, activeCourses, bannedCourses };
}

async function getAdminReports() {
    const reports = await prisma.report.findMany({
        select: reportsFields,
        orderBy: { createdAt: "desc" },
    });
    return reports;
}

async function listUsers({ search, status, role, page, pageSize }) {
    const where = {
        ...(status ? { status } : {}),
        ...(role ? { role } : {}),
        ...(search ? {
            OR: [
                { firstName: { contains: search, mode: "insensitive" } },
                { lastName: { contains: search, mode: "insensitive" } },
                { username: { contains: search, mode: "insensitive" } },
                { email: { contains: search, mode: "insensitive" } },
            ],
        } : {}),
    };
    const [users, total] = await Promise.all([
        prisma.user.findMany({
            where,
            select: userFields,
            orderBy: { createdAt: "desc" },
            skip: (page - 1) * pageSize,
            take: pageSize,
        }),
        prisma.user.count({ where }),
    ]);
    return { users, total, page, pageSize };
}

async function getUserById(userId) {
    return prisma.user.findUnique({
        where: { id: userId },
        select: userFields,
    });
}

async function updateUserStatus(userId, status) {
    return prisma.user.updateMany({
        where: { id: userId, role: "USER" },
        data: { status },
    });
}

async function updateCourseStatus(courseId, status) {
    return prisma.course.updateMany({
        where: { id: courseId },
        data: { status },
    });
}

async function deleteUser(userId) {
    return prisma.user.deleteMany({ where: { id: userId } });
}

async function listCourses() {
    return prisma.course.findMany({
        select: {
            id: true,
            name: true,
            description: true,
            createdAt: true,
            updatedAt: true,
        },
        orderBy: { createdAt: "desc" },
    });
}

async function getCourseById(courseId) {
    return prisma.course.findUnique({
        where: { id: courseId },
        select: {
            id: true,
            name: true,
            description: true,
            status: true,
            createdAt: true,
            updatedAt: true,
        },
    });
}

async function deleteCourse(courseId) {
    return prisma.course.deleteMany({ where: { id: courseId } });
}

module.exports = { getAdminOverview, getAdminReports, listUsers, getUserById, updateUserStatus, deleteUser, listCourses, getCourseById, editCourse, updateCourseStatus, deleteCourse };
