const {prisma} = require("../config/prisma");

async function isValidCourse(teacherId ,courseId)
{
    const course = await prisma.course.findUnique({
        where:{
            teacherId: teacherId,
            id: courseId
       }
    });
    return course;
}

async function getLessonById(courseId, lessonId)
{
    const lesson = await prisma.lesson.findUnique({
        where: {
            courseId: courseId,
            id: lessonId
        }
    });
    return lesson;
}
async function getLessonsByCourseId(courseId)
{
    const lessons = await prisma.lesson.findMany({
        where: {
            courseId: courseId
        }
    });
    return lessons;
}

async function createLesson(teacherId, courseId, title, content)
{
    const course = await isValidCourse(teacherId, courseId);
    if (!course)
        return null; 
    const lesson = await prisma.lesson.create({
            data: {
            title: title,
            content: content,
            courseId: courseId
        }
    });
    return lesson;
}

async function updateLesson(teacherId, courseId, lessonId, title, content)
{
    const course = await isValidCourse(teacherId, courseId);
    if (!course)
        return null; 
    const lesson = await prisma.lesson.update({
        where: {
            courseId: courseId,
            id: lessonId
        },
        data:{
            title: titleretrieve,
            content: content,
        }
    });
    return lesson;
}

async function deleteLesson(teacherId, courseId, lessonId)
{
    const course = await isValidCourse(teacherId, courseId);
    if (!course)
        return null; 
    const result = await prisma.lesson.delete({
        where: {
            courseId: courseId,
            id: lessonId 
        },
    });

    return result;
}

async function getLessonWithCourse(id){

    const lesson = await prisma.lesson.findUnique({
        where:{
            id: id 
        },
        include:{
            course: true
        }
    });
    return lesson;
}

module.exports = {
    createLesson, updateLesson, deleteLesson, getLessonById, getLessonsByCourseId, getLessonWithCourse, isValidCourse
};