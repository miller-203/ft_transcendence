const express = require("express");
const { requireAuth, requireAdmin } = require("../middlewares/requireAuth");
const { getOverview, getReports, getUsers, getUser, addUser, editUser, removeUser, getCourses, getCourse, editCourse, removeCourse } = require("../controllers/admin.controller");

const adminRouter = express.Router();

adminRouter.use(requireAuth, requireAdmin);
adminRouter.get("/overview", getOverview);
adminRouter.get("/reports", getReports);
adminRouter.get("/users", getUsers);
adminRouter.post("/users", addUser);
adminRouter.get("/users/:id", getUser);
adminRouter.patch("/users/:id", editUser);
adminRouter.delete("/users/:id", removeUser);
adminRouter.get("/courses", getCourses);
adminRouter.get("/courses/:id", getCourse);
adminRouter.patch("/courses/:id", editCourse);
adminRouter.delete("/courses/:id", removeCourse);

module.exports = adminRouter;
