const { prisma } = require("../config/prisma");

const userFields = {
    id: true,
    firstName: true,
    lastName: true,
    username: true,
    email: true,
    status: true,
    role: true,
    createdAt: true,
};

async function getAdminOverview() {
    const [totalUsers, totalCourses, admins, moderators, teachers, students, activeUsers, bannedUsers, activeCourses, bannedCourses] = await Promise.all([
        prisma.user.count(),
        prisma.course.count(),
        prisma.user.count({ where: { role: "ADMIN" } }),
        prisma.user.count({ where: { role: "MODERATOR" } }),
        prisma.user.count({ where: { role: "TEACHER" } }),
        prisma.user.count({ where: { role: "STUDENT" } }),
        prisma.user.count({ where: { status: "ACTIVE" } }),
        prisma.user.count({ where: { status: "BANNED" } }),
        prisma.course.count({ where: { status: "ACTIVE" } }),
        prisma.course.count({ where: { status: "BANNED" } }),
    ]);
    return { totalUsers, totalCourses, admins, moderators, teachers, students, activeUsers, bannedUsers, activeCourses, bannedCourses };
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

async function deleteCourse(courseId) {
    return prisma.course.deleteMany({ where: { id: courseId } });
}

module.exports = { getAdminOverview, listUsers, updateUserStatus, deleteUser, listCourses, updateCourseStatus, deleteCourse };
