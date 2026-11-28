const express = require("express");
const { requireAuth, requireAdmin, authorize } = require("../middlewares/requireAuth");
const { getOverview, getReports, getUsers, getUser, addUser, editUser, removeUser, getCourses, getCourse, editCourse, removeCourse } = require("../controllers/admin.controller");

const adminRouter = express.Router();

adminRouter.use(requireAuth);
adminRouter.get("/overview", authorize("ADMIN", "MODERATOR"), getOverview);
adminRouter.get("/reports", authorize("ADMIN", "MODERATOR"),getReports);
adminRouter.get("/users", authorize("ADMIN", "MODERATOR"), getUsers);
adminRouter.post("/users", authorize("ADMIN"), addUser);
adminRouter.get("/users/:id", authorize("ADMIN", "MODERATOR"), getUser);
adminRouter.patch("/users/:id", authorize("ADMIN", "MODERATOR"), editUser);
adminRouter.delete("/users/:id", authorize("ADMIN"), removeUser);
adminRouter.get("/courses", authorize("ADMIN", "MODERATOR"), getCourses);
adminRouter.get("/courses/:id", authorize("ADMIN", "MODERATOR"), getCourse);
adminRouter.patch("/courses/:id", authorize("ADMIN", "MODERATOR"), editCourse);
adminRouter.delete("/courses/:id", authorize("ADMIN"), removeCourse);

module.exports = adminRouter;
