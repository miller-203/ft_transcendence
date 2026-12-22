const {uploadFile, getLessonFiles, removeFile, getFile} = require("../services/files.service");
const path = require("path");
const {uploadPath} = require("../middlewares/upload.middleware");
const { isValidId } = require("../validators/validateId");


async function getLessonFilesController(req, res, next) {
    try {
        const lessonId = Number(req.params?.lessonId);

        if (!isValidId(lessonId))
            return res.status(400).json({
                error: "Bad request"
            });

        const files = await getLessonFiles(lessonId);

        if (!files)
            return res.status(404).json({
                error: "Lesson not found"
            });

        return res.status(200).json(files);
    } catch (error) {
        return next(error);
    }
}

async function uploadFileController(req, res, next) {
    try {
        const file = req.file;
        const lessonId = Number(req.params?.lessonId);
        const uploadfile = await uploadFile(file, lessonId);

        return res.status(201).json(uploadfile);
    } catch (error) {
        return next(error);
    }
}



async function deleteFileController(req, res, next){

    try {

        const fileId = Number(req.params?.fileId);
        const deletedFile =  await removeFile(fileId);
        if (!deletedFile)
            return res.status(404).json({
                error: "Files not found"
            });
        
        return res.status(200).json({
            message: "File deleted successfully"
        });
    } catch (error) {
       return next(error); 
    }
}


async function previewFileController(req, res, next)
{

    try {
        
        const fileId = Number(req.params?.fileId);
        const file = await getFile(fileId);
        if (!file)
            return res.status(404).json({
                error: "Files not found"
            });

        const filePath = path.join(uploadPath, file.storedName);
        res.setHeader("Content-Type", file.mimetype);
        res.setHeader("Content-Disposition", "inline");
        res.setHeader("X-Content-Type-Options", "nosniff");
        res.setHeader("Cache-Control", "private, no-store"); //Bach browser ou proxy maycacheiwch private files. 

        return res.sendFile(filePath);
          
       }
       catch (error) {
       return next(error); 
    }
}

async function downloadFileController(req, res, next)
{

    try {

        const fileId = Number(req.params?.fileId);
        const file = await getFile(fileId);
        if (!file)
            return res.status(404).json({
                error: "File not found"
            });

        const filePath = path.join(uploadPath, file.storedName);
        res.setHeader("Content-Type", file.mimetype);
        res.setHeader("X-Content-Type-Options", "nosniff");

        return res.download(filePath, file.originalName);
       }
       catch (error) {
       return next(error); 
    }
}


module.exports = {
    uploadFileController, getLessonFilesController, deleteFileController, previewFileController , downloadFileController
};