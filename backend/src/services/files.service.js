const {getFileById, getFilesByLessonId, createFile, deleteFile, checkLessonIsExist} = require("../repositories/files.repository");
const fs = require("fs/promises"); //bach n9adro nsta3mlo await blast callbacks
const path = require("path");
const {uploadPath} = require("../middlewares/upload.middleware");

async function uploadFile(file, lessonId)
{
    try{

        const metadata = await createFile(file.originalname, file.filename, file.mimetype, file.size, lessonId);
        return metadata;
    }
    catch(error){
        try{

            await fs.unlink(file.path)
        }
        catch (unlinkerr)
        {
            console.error("File cleanup failed:", file.path, unlinkerr);
        }
        throw error;
    }
}

async function getLessonFiles(lessonId){

    const checkLesson = await checkLessonIsExist(lessonId);
    if (!checkLesson)
        return null;
    const files = await getFilesByLessonId(lessonId);
    return files;
}

async function getFile(fileId)
{
    const file = await getFileById(fileId);
    return file;
}

async function removeFile(fileId)
{
    const file = await getFileById(fileId);
    if (!file)
        return null;
    const filePath = path.join(uploadPath, file.storedName);

    try{
        await fs.unlink(filePath);
    }
    catch (error){
        if (error.code !== "ENOENT")
            throw error; 
    }
    const removedFile = await deleteFile(fileId);
    return removedFile;
}

module.exports = {
    uploadFile, getLessonFiles, getFile, removeFile
};