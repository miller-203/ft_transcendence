const { prisma } = require("../config/prisma");

async function findPublicCourses({ level, skip, take })
{
    const where = level ? { level } : {};
    const [courses, total] = await Promise.all([
        prisma.course.findMany({
            where,
            skip,
            take,
            orderBy: { createdAt: "desc" },
            select: {
                id: true,
                title: true,
                level: true,
                teacherId: true,
                createdAt: true,
                updatedAt: true,
                teacher: { select: { username: true, firstName: true, lastName: true } }
            }
        }),
        prisma.course.count({ where })
    ]);
    return { courses, total };
}

async function findPublicCourseById(id)
{
    return prisma.course.findUnique({
        where: { id },
        select: {
            id: true,
            title: true,
            level: true,
            teacherId: true,
            createdAt: true,
            updatedAt: true,
            teacher: { select: { username: true, firstName: true, lastName: true } },
            lessons: { select: { id: true, title: true, content: true } }
        }
    });
}

async function createPublicCourse({ title, level, teacherId })
{
    return prisma.course.create({
        data: { title, level, teacherId }
    });
}

async function updatePublicCourseById(id, { title, level })
{
    return prisma.course.update({
        where: { id },
        data: { title, level }
    });
}

async function deletePublicCourseById(id)
{
    const [, deleted] = await prisma.$transaction([
        prisma.lesson.deleteMany({ where: { courseId: id } }),
        prisma.course.delete({ where: { id } })
    ]);
    return deleted;
}

module.exports = {
    findPublicCourses,
    findPublicCourseById,
    createPublicCourse,
    updatePublicCourseById,
    deletePublicCourseById
};