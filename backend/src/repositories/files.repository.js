const {prisma} = require("../config/prisma");

async function createFile(originalName, storeName, mimetype, size, lessonId)
{
   const fileMetaData = await prisma.file.create({
        data:{

            originalName:originalName,
            storedName: storeName,
            mimetype: mimetype,
            size: size,
            lessonId: lessonId
        }
   });
   return fileMetaData;
}

async function getFileById(id){
    const file = await prisma.file.findUnique({
        where:{
            id : id
        }
    });
    return file;
}

async function checkLessonIsExist(lessonId)
{
    const lesson = await prisma.lesson.findUnique({
        where:{
            id: lessonId
        }
    });
    return lesson;
}

async function getFilesByLessonId(lessonId)
{
    const files = await prisma.file.findMany({
        where :{
            lessonId: lessonId
        }
    });

    return files;
}

async function deleteFile(id) {
    const result = await prisma.file.delete({
        where: {
            id: id
        }
    });
    return result;
}

module.exports = {
    createFile, getFileById, getFilesByLessonId, deleteFile, checkLessonIsExist
};