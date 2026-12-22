const { getFileById } = require("../repositories/files.repository");
const { isValidId } = require("../validators/validateId");

async function checkFileBelongsToLesson(req, res, next) {

    const lessonId = Number(req.params?.lessonId);
    const fileId = Number(req.params?.fileId);

    if (!isValidId(lessonId) || !isValidId(fileId))
        return res.status(400).json({
            error: "Bad request"
        });

    try {
        const file = await getFileById(fileId);

        if (!file || file.lessonId !== lessonId)
            return res.status(404).json({
                error: "File not found"
            });

        return next();
    } catch (error) {
        return next(error);
    }
}

module.exports = {
    checkFileBelongsToLesson
};