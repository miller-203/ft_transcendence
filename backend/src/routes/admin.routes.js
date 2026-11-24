const express = require("express");
const { requireAuth, requireAdmin } = require("../middlewares/requireAuth");
const { getOverview, getUsers, setUserStatus, removeUser, getCourses, setCourseStatus, removeCourse } = require("../controllers/admin.controller");

const adminRouter = express.Router();
adminRouter.use(requireAuth, requireAdmin);
adminRouter.get("/overview", getOverview);
adminRouter.get("/users", getUsers);
adminRouter.patch("/users/:id/status", setUserStatus);
adminRouter.delete("/users/:id", removeUser);
adminRouter.get("/courses", getCourses);
adminRouter.patch("/courses/:id/status", setCourseStatus);
adminRouter.delete("/courses/:id", removeCourse);

module.exports = adminRouter;
