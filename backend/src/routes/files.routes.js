const express = require("express");
const fileRouter = express.Router();
const {requireAuth} = require("../middlewares/requireAuth");
const {requireTeacher} = require("../middlewares/requireTeacher");
const {checkLessonOwner} = require("../middlewares/requireLessonOwner");
const {validateFileContent, upload} = require("../middlewares/upload.middleware");
const {requireLessonAccess} = require("../middlewares/requireLessonAccess");
const {getLessonFilesController, uploadFileController ,deleteFileController, downloadFileController, previewFileController, } = require("../controllers/files.controller");
const { checkFileBelongsToLesson } = require("../middlewares/checkFileBelongsToLesson");



fileRouter.get("/:lessonId/files/:fileId/preview",requireAuth, requireLessonAccess,checkFileBelongsToLesson, previewFileController);

fileRouter.get("/:lessonId/files/:fileId/download",requireAuth, requireLessonAccess,checkFileBelongsToLesson,downloadFileController);

fileRouter.get("/:lessonId/files", requireAuth, requireLessonAccess,getLessonFilesController);
fileRouter.post("/:lessonId/files", requireAuth, requireTeacher, checkLessonOwner, upload.single("attachment"), validateFileContent, uploadFileController);
fileRouter.delete("/:lessonId/files/:fileId", requireAuth, requireTeacher, checkLessonOwner, checkFileBelongsToLesson, deleteFileController);

module.exports = fileRouter;