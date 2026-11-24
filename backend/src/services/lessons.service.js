const {getLessonsByCourseId, createLesson, updateLesson, deleteLesson, getLessonById} = require("../repositories/lessons.repository");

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

   const result = await deleteLesson(teacherId, courseId, lessonId);

   return result;
}

module.exports = {
     getLessonsOfCourse, postLessonLogic, patchLessonLogic, deleteLessonLogic, getLessonLogic
}