const {prisma} = require("../config/prisma");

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

module.exports = {
    createLessonContent
};