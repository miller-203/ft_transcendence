const {createLessonContent, getLessonContents, getContentById, updateLessonContent, deleteLessonContent} = require("../repositories/lessonContent.repository");
const {getLessonWithCourse, getLessonById} = require("../repositories/lessons.repository");

function throwError(message, status)
{
    const error = new Error(message);
    error.status = status;
    throw error;
}

function validateString(str)
{
    if (!str || typeof str !== "string"
        || !str.trim())
        return false;

   return true; 
}

// Source - https://stacoverflow.com/a/43467144
// Posted by Pavlo, modified by community. See post 'Timeline' for change history
// Retrieved 2026-12-07, License - CC BY-SA 4.0

function ValidateHttpUrl(string)
{
    let url;

    try{
        url = new URL(string);
    }catch(_){
        return false;
    }

    return url.protocol === "http:" || url.protocol === "https:";
}


async function createContent(lessonId, title, type, content, position){

    let id = Number(lessonId);
    if (!Number.isInteger(id) || id <= 0  
    || !Number.isInteger(position) || position <= 0)
            throwError("Invalid input", 400);
    if (!validateString(title) || !validateString(type) || !validateString(content))
            throwError("Invalid input", 400);
    if (type !== "ARTICLE" && type !== "VIDEO")
            throwError("Invalid input", 400);
    if (type === "VIDEO" && !ValidateHttpUrl(content))
            throwError("Invalid video url", 400);

    const lesson = await getLessonWithCourse(id);
    if (!lesson)
        throwError("Lesson not found", 404);
    const newContent = await createLessonContent(
        id, title, type, content, position
    );
    return newContent;
}

async function getContents(lessonId){

    let id = Number(lessonId);
    if (!Number.isInteger(id) || id <= 0) 
            throwError("Invalid input", 400);

    const lesson = await getLessonWithCourse(id);
    if (!lesson)
        throwError("Lesson not found", 404);
    const contents = await getLessonContents(id);
    return contents;
}

async function getContent(lessonId, contentId)
{
    const lessonID = Number(lessonId);
    const contentID = Number(contentId); 
    if (!Number.isInteger(lessonID) || !Number.isInteger(contentID)
         || lessonID <= 0 || contentID <= 0) 
        throwError("Invalid input", 400);

    const contents = await getContentById(lessonID, contentID);
    return contents;
}

async function updateContent(lessonId, contentId, data)
{
    if (!data || typeof data !== "object" ||
        Array.isArray(data) || Object.keys(data).length === 0)
        throwError("Invalid input", 400)

    const lessonID = Number(lessonId);
    const contentID = Number(contentId); 
    if (!Number.isInteger(lessonID) || !Number.isInteger(contentID)||
        lessonID <= 0 || contentID <= 0)
        throwError("Invalid input", 400);
        

    if (data.title !== undefined){
        if (!validateString(data.title))
            throwError("Invalid input", 400);
    }

    if (data.type !== undefined){

        if (!validateString(data.type) || 
           (data.type !== "ARTICLE" && data.type !== "VIDEO"))
            throwError("Invalid input", 400);
    }

    if (data.content !== undefined){
        
        if (!validateString(data.content))
            throwError("Invalid content", 400);
    }

    if (data.position !== undefined)
    {
       if (!Number.isInteger(data.position) || data.position <= 0) 
            throwError("Invalid position", 400);
    }

    const allowedFields = ["title", "type", "content", "position"];
    for (const key of Object.keys(data))
    {
        if (!allowedFields.includes(key))
           throwError("Invalid field", 400);
    }

    const oldContent = await getContentById(lessonID, contentID);

    if (!oldContent)
        return null;

    const finalType = data.type ?? oldContent.type;
    const finalContent = data.content ?? oldContent.content;

    if (finalType === "VIDEO" && !ValidateHttpUrl(finalContent))
        throwError("Invalid video URL", 400);
    const updatedContent = await  updateLessonContent(lessonID, contentID, data);

    return updatedContent;
}

async function deleteContent(lessonId, contentId)
{
    const lessonID = Number(lessonId);
    const contentID = Number(contentId); 
    if (!Number.isInteger(lessonID) || !Number.isInteger(contentID)||
        lessonID <= 0 || contentID <= 0)
        throwError("Invalid input", 400);

    const deletedContent = await deleteLessonContent(lessonID, contentID);
    return deletedContent;
}

module.exports ={
    createContent, getContents, getContent, updateContent, deleteContent
};