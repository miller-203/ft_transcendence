const {getLessonWithCourse} = require("../repositories/lessons.repository");
const { getStudentCourseProgress } = require("../repositories/progress.repository");


async function requireLessonAccess(req, res, next)
{
    const lessonId = Number(req.params.lessonId);
    if (!Number.isInteger(lessonId) || lessonId <= 0)
        return res.status(400).json({
            error: "Bad request"
        });
    
    try{

        const lesson = await getLessonWithCourse(lessonId);
        if (!lesson)
            return res.status(404).json({
                error: "Lesson not found"
            });
        if (req.user.type === "TEACHER" && 
            lesson.course.teacherId === req.user.id)
                return next();
        
        if (req.user.type === "STUDENT")
        {
            const progress = await getStudentCourseProgress(req.user.id, lesson.courseId);
            if (progress)
                return next();
        }
        return res.status(403).json({
            error: "Forbidden"
        });
    }
    catch (error) {
        return next(error);
    }
}



module.exports = {requireLessonAccess};
