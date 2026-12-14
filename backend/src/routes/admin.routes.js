const express = require("express");
const { requireAuth, authorize } = require("../middlewares/requireAuth");
const { registrations, getOverview, getReports, editReport, getUsers, getUser, addUser, editUser, removeUser, getCourses, getCourse, editCourse, removeCourse } = require("../controllers/admin.controller");
const { validateRegister } = require("../validators/validateRegistration");

const adminRouter = express.Router();

adminRouter.use(requireAuth);
adminRouter.get("/overview", authorize("ADMIN", "MODERATOR"), getOverview);
adminRouter.get("/registrations", authorize("ADMIN", "MODERATOR"), registrations);
adminRouter.get("/reports", authorize("ADMIN", "MODERATOR"),getReports);
adminRouter.patch("/reports/:id", authorize("ADMIN", "MODERATOR"), editReport);
adminRouter.get("/users", authorize("ADMIN", "MODERATOR"), getUsers);
adminRouter.post("/users", authorize("ADMIN"), validateRegister, addUser);
adminRouter.get("/users/:id", authorize("ADMIN", "MODERATOR"), getUser);
adminRouter.patch("/users/:id", authorize("ADMIN", "MODERATOR"), editUser);
adminRouter.delete("/users/:id", authorize("ADMIN"), removeUser);
adminRouter.get("/courses", authorize("ADMIN", "MODERATOR"), getCourses);
adminRouter.get("/courses/:id", authorize("ADMIN", "MODERATOR"), getCourse);
adminRouter.patch("/courses/:id", authorize("ADMIN", "MODERATOR"), editCourse);
adminRouter.delete("/courses/:id", authorize("ADMIN"), removeCourse);

module.exports = adminRouter;
