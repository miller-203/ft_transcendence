const {getLessonsByCourseId, createLesson, updateLesson, deleteLesson, getLessonById, isValidCourse} = require("../repositories/lessons.repository");

const path = require("path");
const fs = require("fs/promises");

const {getFilesByLessonId} = require("../repositories/files.repository");
const {uploadPath} = require("../middlewares/upload.middleware");

async function getLessonsOfCourse(courseId){

    const result = await getLessonsByCourseId(courseId);
    
    return result;
}

async function getLessonLogic(courseId, lessonId) {
    return await getLessonById(courseId, lessonId);
}

async function postLessonLogic(teacherId, courseId, title, content){

    const result = await createLesson(teacherId, courseId, title, content);

    return result;
}
async function patchLessonLogic(teacherId,courseId, lessonId, title, content){

   const result = await updateLesson(teacherId, courseId, lessonId, title, content);

   return result;
}

async function deleteLessonLogic(teacherId, courseId, lessonId){

    const course = await isValidCourse(teacherId, courseId);
    if (!course)
        return null; 
    const files = await getFilesByLessonId(lessonId);
    const result = await deleteLesson(teacherId, courseId, lessonId);
    if (result)
    {
        for (const file of files)
        {
            try {
               const filePath = path.join(uploadPath, file.storedName)
               await fs.unlink(filePath);
            } catch (error) {
                console.error("File cleanup failed:", file.storedName, error);
            }
        }
    }

   return result;
}

module.exports = {
     getLessonsOfCourse, postLessonLogic, patchLessonLogic, deleteLessonLogic, getLessonLogic
}