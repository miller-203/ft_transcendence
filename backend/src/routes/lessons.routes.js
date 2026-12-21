const express = require("express");
const courseLessonsRouter = express.Router();
const {requireAuth} = require("../middlewares/requireAuth");
const {requireTeacher} = require("../middlewares/requireTeacher");
const { getLessons , postLesson, patchLesson, removeLesson, getLesson} = require("../controllers/lessons.controller");

courseLessonsRouter.get("/:courseId/lessons",  getLessons);
courseLessonsRouter.get("/:courseId/lessons/:lessonId", getLesson);
courseLessonsRouter.post("/:courseId/lessons", requireAuth, requireTeacher, postLesson);
courseLessonsRouter.patch("/:courseId/lessons/:lessonId", requireAuth, requireTeacher, patchLesson);
courseLessonsRouter.delete("/:courseId/lessons/:lessonId", requireAuth, requireTeacher, removeLesson);

module.exports = courseLessonsRouter;