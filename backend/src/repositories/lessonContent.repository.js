const {prisma} = require("../config/prisma");
const { getLesson } = require("../controllers/lessons.controller");
const { updatePublicCourseById } = require("./publicCourses.repository");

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

async function updateLessonContent(lessonId, contentId, data)
{
    try{
        const updatedContent = await prisma.lessonContent.update({
            where:{
                id: contentId,
                lessonId: lessonId
            },
            data
        });

        return  updatedContent;
    } catch (error){
        if (error.code === "P2025")
            return null;
        throw error;
    }
}

async function deleteLessonContent(lessonId, contentId) 
{
    try{

        const deletedContent = await prisma.lessonContent.delete({
            where:{
                id: contentId,
                lessonId: lessonId
            },
        });
        return deletedContent;
    } catch (error){
        if (error.code === "P2025")
            return null;
        throw error;
    }
}

module.exports = {
    createLessonContent, getLessonContents, getContentById, updateLessonContent, deleteLessonContent
};