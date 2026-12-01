const { getCourseById } = require("../repositories/courses.repository");
const {getStudentCourseProgress, createStudentCourseProgress,updateStudentCourseProgress} = require("../repositories/progress.repository");

async function getStudentProgress(studentId, courseId)
{
    const progress = await getStudentCourseProgress(studentId, courseId);
    return progress;
}

async function createStudentProgress(studentId, courseId)
{
    const checkCourse = await getCourseById(courseId);
    if (!checkCourse)
    {
        const error = new Error("Course not found");
        error.status = 404;
        throw error;
    }         
    const progress = await createStudentCourseProgress(studentId, courseId);
    return progress;
}

async function updateStudentProgress(studentId, courseId, progress)
{
    if (!Number.isInteger(progress) || progress < 0 || progress > 100)
    {
        const error = new Error("Progress must be between 0 and 100");
        error.status = 400;
        throw error;
    }
    const prog = await updateStudentCourseProgress(studentId, courseId, progress);
    return prog;
}

module.exports = {
    getStudentProgress, createStudentProgress,
    updateStudentProgress
};