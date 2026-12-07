const {prisma} = require("../config/prisma");
const { getLesson } = require("../controllers/lessons.controller");

async function createLessonContent(lessonId, title, type, content, position)
{
    const LessonContent = await prisma.lessonContent.create({

        data:{
            lessonId: lessonId,
            title: title,
            type: type,
            content: content, 
            position: position
        }
    });
    return LessonContent;
}

async function getLessonContents(lessonId)
{
    const lessonContents = await prisma.lessonContent.findMany({
        where:{
            lessonId: lessonId
        },
        orderBy:{
            position: "asc"
        } 
    });
    return lessonContents;
}

async function getContentById(lessonId, contentId)
{
    const Content = await prisma.lessonContent.findFirst({
        where:{
            id: contentId,
            lessonId: lessonId
        }
    });
    return Content;
}

module.exports = {
    createLessonContent, getLessonContents, getContentById
};