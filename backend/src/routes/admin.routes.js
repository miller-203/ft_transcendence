const express = require("express");
const { requireAuth, authorize } = require("../middlewares/requireAuth");
const { logins, getOverview, getReports, editReport, getUsers, getUser, addUser, editUser, removeUser, getCourses, getCourse, editCourse, removeCourse } = require("../controllers/admin.controller");
const { validateRegister } = require("../validators/validateRegistration");

const adminRouter = express.Router();

adminRouter.use(requireAuth);
adminRouter.get("/overview", authorize("ADMIN", "MODERATOR"), getOverview);
adminRouter.get("/logins", authorize("ADMIN", "MODERATOR"), logins);
adminRouter.get("/users", authorize("ADMIN", "MODERATOR"), getUsers);
adminRouter.post("/users", authorize("ADMIN"), validateRegister, addUser);
adminRouter.get("/users/:id", authorize("ADMIN", "MODERATOR"), getUser);
adminRouter.patch("/users/:id", authorize("ADMIN", "MODERATOR"), editUser);
adminRouter.delete("/users/:id", authorize("ADMIN"), removeUser);

module.exports = adminRouter;
