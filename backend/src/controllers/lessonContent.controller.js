const {createContent, getContents, getContent, updateContent, deleteContent} = require("../services/lessonContent.service");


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

async function getContentsController(req, res, next)
{
    try {

        const lessonId = req.params.lessonId;

        const contents = await getContents(lessonId) 
        return res.status(200).json(contents);
    } catch (error) {
        
        next(error);
    }
}

async function getContentController(req, res, next)
{
    try {

        const lessonId = req.params.lessonId;
        const contentId = req.params.contentId;

        const content = await getContent(lessonId, contentId) 
        if (!content)
            return res.status(404).json({
                error: "Content Not found"
            });
        return res.status(200).json(content);
    } catch (error) {
        
        next(error);
    }
}

async function updateContentController(req, res, next)
{

    try {

        const lessonId = req.params.lessonId;
        const contentId = req.params.contentId;
        const data = req.body; 

        const newContent = await updateContent(lessonId, contentId, data); 
        if (!newContent)
            return res.status(404).json({
                error: "Content not found"
            });
        return res.status(200).json(newContent);
    } catch (error) {
        
        next(error);
    }
}

async function deleteContentController(req, res, next)
{
    try {

        const lessonId = req.params.lessonId;
        const contentId = req.params.contentId;

        const deletedContent = await deleteContent(lessonId, contentId); 
        if (!deletedContent)
            return res.status(404).json({
                error: "Content not found"
            });
        return res.status(200).json(deletedContent);
    } catch (error) {
        
        next(error);
    }
}

module.exports = {
    createContentController, getContentsController, getContentController, updateContentController, deleteContentController
};