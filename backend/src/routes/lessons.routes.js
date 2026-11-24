const express = require("express");
const courseLessonsRouter = express.Router();
// const {verifyCsrf}= require("../middlewares/verifyCsrf");
const {requireAuth} = require("../middlewares/requireAuth");
const {requireTeacher} = require("../middlewares/requireTeacher");
const { getLessons , postLesson, patchLesson, removeLesson, getLesson} = require("../controllers/lessons.controller");

courseLessonsRouter.get("/:courseId/lessons", requireAuth, getLessons);
courseLessonsRouter.get("/:courseId/lessons/:lessonId", requireAuth, getLesson);
courseLessonsRouter.post("/:courseId/lessons", requireAuth, requireTeacher, /*verifyCsrf,*/ postLesson);
courseLessonsRouter.patch("/:courseId/lessons/:lessonId", requireAuth, requireTeacher, /*verifyCsrf,*/ patchLesson);
courseLessonsRouter.delete("/:courseId/lessons/:lessonId", requireAuth, requireTeacher,  /*verifyCsrf,*/ removeLesson);

module.exports = courseLessonsRouter;