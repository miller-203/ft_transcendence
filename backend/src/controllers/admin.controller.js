const {
    getAdminOverview,
    getAdminReports,
    listUsers,
    getUserById,
    updateUser,
    deleteUser,
    listCourses,
    getCourseById,
    updateCourseStatus,
    deleteCourse,
} = require("../services/admin.service");

const { register } = require("../services/auth.service");


async function parseCourseId(value) {
    const id = Number(value);
    return Number.isSafeInteger(id) && id > 0 ? id : null;
}

async function getOverview(req, res, next) {
    try {
        return res.json(await getAdminOverview());
    } catch (error) {
        return next(error);
    }
}

async function getReports(req, res, next) {
    const page = Number(req.query.page ?? 1);
    const pageSize = Number(req.query.pageSize ?? 10);
    if (!Number.isSafeInteger(page) || page < 1 ||
        !Number.isSafeInteger(pageSize) || pageSize < 1 || pageSize > 20) {
        return res.status(400).json({ error: "Invalid query parameters" });
    }
    try {
        return res.json(await getAdminReports({ page, pageSize }));
    } catch (error) {
        return next(error);
    }
}

async function getUsers(req, res, next) {
    const page = Number(req.query.page ?? 1);
    const pageSize = Number(req.query.pageSize ?? 10);
    if (!Number.isSafeInteger(page) || page < 1 ||
        !Number.isSafeInteger(pageSize) || pageSize < 1 || pageSize > 20) {
        return res.status(400).json({ error: "Invalid query parameters" });
    }
    try {
        return res.json(await listUsers({ page, pageSize }));
    } catch (error) {
        return next(error);
    }
}

async function addUser(req, res, next) {
    try {
        const user = await register(req);
        return res.status(201).json(user);
    } catch (error) {
        return next(error);
    }
}

async function getUser(req, res, next) {
    const userId = req.params.id;
    if (!userId) return res.status(400).json({ error: "Invalid user id" });
    try {
        const user = await getUserById(userId);
        if (!user) return res.status(404).json({ error: "User not found" });
        return res.json(user);
    } catch (error) {
        return next(error);
    }
}


async function editUser(req, res, next) {
    const userId = req.params.id;
    if (!userId) return res.status(400).json({ error: "Invalid user id" });
    if (userId === req.user.id) return res.status(400).json({ error: "You cannot change your own account status or role" });
    const  status  = req.body?.status;
    if (status !== "ACTIVE" && status !== "BANNED") {
        return res.status(400).json({ error: "Status must be ACTIVE or BANNED" });
    }
    const role = req.body?.role;
    if (role !== "MODERATOR" && role !== "USER") {
        return res.status(400).json({ error: "Role must be MODERATOR or USER" });
    }
    if (status === req.user.status && role === req.user.role) {
        return res.status(400).json({ error: "No changes detected except for status or role" });
    }
    try {
        const result = await updateUser(userId, status, role);
        if (!result.count) return res.status(404).json({ error: "User not found or cannot be managed" });
        return res.json({ message: "User updated successfully" });
    } catch (error) {
        return next(error);
    }
}

async function removeUser(req, res, next) {
    const userId = req.params.id;
    if (!userId) return res.status(400).json({ error: "Invalid user id" });
    if (userId === req.user.id) return res.status(400).json({ error: "You cannot delete your own account" });
    try {
        const result = await deleteUser(userId);
        if (!result.count) return res.status(404).json({ error: "User not found or cannot be managed" });
        return res.json({ message: "User deleted" });
    } catch (error) {
        return next(error);
    }
}

async function getCourses(req, res, next) {
    const page = Number(req.query.page ?? 1);
    const pageSize = Number(req.query.pageSize ?? 10);
    if (!Number.isSafeInteger(page) || page < 1 ||
        !Number.isSafeInteger(pageSize) || pageSize < 1 || pageSize > 20) {
        return res.status(400).json({ error: "Invalid query parameters" });
    }
    try {
        return res.json(await listCourses({ page, pageSize }));
    } catch (error) {
        return next(error);
    }
}

async function getCourse(req, res, next) {
    const courseId = parseCourseId(req.params.id);
    if (!courseId) return res.status(400).json({ error: "Invalid course id" });
    try {
        const course = await getCourseById(courseId);
        if (!course) return res.status(404).json({ error: "Course not found" });
        return res.json(course);
    } catch (error) {
        return next(error);
    }
}

async function editCourse(req, res, next) {
    const courseId = parseCourseId(req.params.id);
    if (!courseId) return res.status(400).json({ error: "Invalid course id" });
    const status = req.body?.status;
    if (status !== "ACTIVE" && status !== "BANNED") {
        return res.status(400).json({ error: "Status must be ACTIVE or BANNED" });
    }
    if (status === req.user.status) {
        return res.status(400).json({ error: "No changes detected except for status" });
    }
    try {
        const result = await updateCourseStatus(courseId, status);
        if (!result.count) return res.status(404).json({ error: "Course not found or cannot be managed" });
        return res.json({ message: `Course ${status === "BANNED" ? "banned" : "unbanned"}` });
    } catch (error) {
        return next(error);
    }
}

async function removeCourse(req, res, next) {
    const courseId = parseCourseId(req.params.id);
    if (!courseId) return res.status(400).json({ error: "Invalid course id" });
    try {
        const result = await deleteCourse(courseId);
        if (!result.count) return res.status(404).json({ error: "Course not found or cannot be managed" });
        return res.json({ message: "Course deleted" });
    } catch (error) {
        return next(error);
    }
}

module.exports = { getOverview, getReports, getUsers, addUser, getUser, editUser, removeUser, getCourses, getCourse, editCourse, removeCourse };
