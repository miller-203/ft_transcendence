const { getLessonWithCourse } = require("../repositories/lessons.repository");
const { isValidId } = require("../validators/validateId");

async function checkLessonOwner(req, res, next)
{
    const id = Number(req.params?.lessonId);

    if (!isValidId(id))
        return res.status(400).json({
            error: "Bad request"
        });

    try {
        const lesson = await getLessonWithCourse(id);

        if (!lesson)
            return res.status(404).json({
                error: "Lesson not found"
            });

        if (lesson.course.teacherId === req.user.id)
            return next();

        return res.status(403).json({
            error: "Forbidden"
        });
    } catch (error) {
        return next(error);
    }
}

module.exports = {
    checkLessonOwner
};