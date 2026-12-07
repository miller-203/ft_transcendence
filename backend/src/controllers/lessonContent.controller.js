const {createContent} = require("../services/lessonContent.service");


async function createContentController(req, res, next)
{

    try {

        const lessonId = req.params.lessonId;

        const {title, type ,content, position} = req.body??{};
        const newContent = await createContent
        (lessonId, title, type, content, position);
        return res.status(201).json(newContent);
    } catch (error) {
        
        next(error);
    }
}

module.exports = {
    createContentController
};