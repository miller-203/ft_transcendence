const express = require("express");
const { requireApiKey } = require("../middlewares/requireApiKey");
const { publicApiLimiter } = require("../middlewares/publicApiLimiter");
const {
    listCourses,
    getCourse,
    postCourse,
    putCourse,
    deleteCourse
} = require("../controllers/publicCourses.controller");

const publicRouter = express.Router();

publicRouter.use(requireApiKey);
publicRouter.use(publicApiLimiter);

publicRouter.get("/courses", listCourses);
publicRouter.get("/courses/:id", getCourse);
publicRouter.post("/courses", postCourse);
publicRouter.put("/courses/:id", putCourse);
publicRouter.delete("/courses/:id", deleteCourse);

module.exports = publicRouter;