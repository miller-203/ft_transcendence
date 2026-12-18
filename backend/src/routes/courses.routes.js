const express = require("express");
const coursesRouter = express.Router();
const {requireAuth} = require("../middlewares/requireAuth");
const {requireTeacher} = require("../middlewares/requireTeacher");

const {
    getCourses,
    getCoursebyId,
    postCourse,
    patchCourse,
    deleteCourse,
    getPublicCourses
} = require("../controllers/courses.controller");

coursesRouter.get("/catalog", getPublicCourses);
coursesRouter.get("/", requireAuth, requireTeacher,getCourses);  
coursesRouter.get("/:id", getCoursebyId);  
coursesRouter.post("/", requireAuth , /*verifyCsrf,*/requireTeacher, postCourse); 
coursesRouter.patch("/:id", requireAuth , requireTeacher, /*verifyCsrf,*/ patchCourse);
coursesRouter.delete("/:id",requireAuth , requireTeacher,  /*verifyCsrf,*/ deleteCourse);


module.exports = coursesRouter;