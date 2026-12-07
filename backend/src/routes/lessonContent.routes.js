const express = require("express");
const LessonContentRouter = express.Router();

const {requireAuth} = require("../middlewares/requireAuth");
const {requireTeacher} = require("../middlewares/requireTeacher");
const {checkLessonOwner} = require("../middlewares/requireLessonOwner");
const {requireLessonAccess} = require("../middlewares/requireLessonAccess");

const { getContentsController, createContentController, updateContentController, deleteContentController, getContentController} = require("../controllers/lessonContent.controller");

LessonContentRouter.get("/:lessonId/contents/:contentId", requireAuth, requireLessonAccess, getContentController);
LessonContentRouter.get("/:lessonId/contents",
    requireAuth,
    requireLessonAccess,
    getContentsController
);
LessonContentRouter.post(
    "/:lessonId/contents",
    requireAuth,
    requireTeacher,
    checkLessonOwner,
    createContentController 
);
LessonContentRouter.patch("/:lessonId/contents/:contentId",
    requireAuth,
    requireTeacher,
    checkLessonOwner,
    updateContentController           
);
LessonContentRouter.delete("/:lessonId/contents/:contentId",
    requireAuth,
    requireTeacher,
    checkLessonOwner,
    deleteContentController           
);




module.exports = LessonContentRouter;