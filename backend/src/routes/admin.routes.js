const express = require("express");
const { requireAuth, requireAdmin } = require("../middlewares/requireAuth");
const { getOverview, getUsers, getUser, addUser, editUserStatus, removeUser, getCourses, getCourse, editCourseStatus, removeCourse } = require("../controllers/admin.controller");

const adminRouter = express.Router();

adminRouter.use(requireAuth, requireAdmin);
adminRouter.get("/overview", getOverview);
adminRouter.get("/users", getUsers);
adminRouter.post("/users", addUser);
adminRouter.get("/users/:id", getUser);
adminRouter.patch("/users/:id", editUserStatus);
adminRouter.delete("/users/:id", removeUser);
adminRouter.get("/courses", getCourses);
adminRouter.get("/courses/:id", getCourse);
adminRouter.patch("/courses/:id", editCourseStatus);
adminRouter.delete("/courses/:id", removeCourse);

module.exports = adminRouter;
