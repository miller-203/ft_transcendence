const {
    getAdminOverview,
    getRegistrations,
    getAdminReports,
    updateReportStatus,
    listUsers,
    getUserById,
    getManagedUser,
    updateUser,
    deleteUser,
    listCourses,
    getCourseById,
    updateCourse,
    deleteCourse,
} = require("../services/admin.service");

const { registerUser } = require("../services/auth.service");

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;


function parseCourseId(value) {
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

async function registrations(req, res, next) {
    try {
        return res.json(await getRegistrations());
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

async function editReport(req, res, next) {
    const reportId = req.params.id;
    if (!UUID_PATTERN.test(reportId)) return res.status(400).json({ error: "Invalid report id" });
    const status = req.body?.status;
    if (!["PENDING", "REVIEWED", "DISMISSED"].includes(status)) {
        return res.status(400).json({ error: "Status must be PENDING, REVIEWED, or DISMISSED" });
    }
    try {
        const report = await updateReportStatus(reportId, status);
        if (!report) return res.status(404).json({ error: "Report not found" });
        return res.json(report);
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
        const user = await registerUser(req.body);
        return res.status(201).json({ user });
    } catch (error) {
        if (error.code === "P2002") {
            return res.status(409).json({ error: "Username or email already exists" });
        }
        return next(error);
    }
}

async function getUser(req, res, next) {
    const userId = req.params.id;
    if (!UUID_PATTERN.test(userId)) return res.status(400).json({ error: "Invalid user id" });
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
    if (!UUID_PATTERN.test(userId)) return res.status(400).json({ error: "Invalid user id" });
    if (userId === req.user.id) return res.status(400).json({ error: "You cannot change your own account status or role" });
    const status = req.body?.status;
    const role = req.body?.role;
    if (status !== undefined && status !== "ACTIVE" && status !== "BANNED") {
        return res.status(400).json({ error: "Status must be ACTIVE or BANNED" });
    }
    if (role !== undefined && role !== "MODERATOR" && role !== "USER") {
        return res.status(400).json({ error: "Role must be MODERATOR or USER" });
    }
    if (status === undefined && role === undefined) {
        return res.status(400).json({ error: "Provide status and/or role" });
    }
    try {
        const target = await getManagedUser(userId);
        if (!target) return res.status(404).json({ error: "User not found" });
        if (target.role === "ADMIN") return res.status(403).json({ error: "Admin accounts cannot be managed here" });
        if (req.user.role === "MODERATOR" && (target.role !== "USER" || role !== undefined)) {
            return res.status(403).json({ error: "Moderators can only change the status of regular users" });
        }
        const data = {};
        if (status !== undefined) data.status = status;
        if (role !== undefined) data.role = role;
        if (Object.entries(data).every(([key, value]) => target[key] === value)) {
            return res.status(400).json({ error: "No changes detected" });
        }
        const result = await updateUser(userId, data, req.user.role);
        if (!result.count) return res.status(404).json({ error: "User not found" });
        return res.json({ message: "User updated successfully" });
    } catch (error) {
        return next(error);
    }
}

async function removeUser(req, res, next) {
    const userId = req.params.id;
    if (!UUID_PATTERN.test(userId)) return res.status(400).json({ error: "Invalid user id" });
    if (userId === req.user.id) return res.status(400).json({ error: "You cannot delete your own account" });
    try {
        const target = await getManagedUser(userId);
        if (!target) return res.status(404).json({ error: "User not found" });
        if (target.role === "ADMIN") return res.status(403).json({ error: "Admin accounts cannot be deleted here" });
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
    const { title, level } = req.body ?? {};
    const data = {};
    if (title !== undefined) {
        if (typeof title !== "string" || !title.trim() || title.trim().length > 200) {
            return res.status(400).json({ error: "Title must be a non-empty string up to 200 characters" });
        }
        data.title = title.trim();
    }
    if (level !== undefined) {
        if (!["beginner", "intermediate", "advanced"].includes(level)) {
            return res.status(400).json({ error: "Level must be beginner, intermediate, or advanced" });
        }
        data.level = level;
    }
    if (Object.keys(data).length === 0) {
        return res.status(400).json({ error: "Provide title and/or level" });
    }
    try {
        const result = await updateCourse(courseId, data);
        if (!result) return res.status(404).json({ error: "Course not found" });
        return res.json(result);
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

module.exports = { registrations, getOverview, getReports, editReport, getUsers, addUser, getUser, editUser, removeUser, getCourses, getCourse, editCourse, removeCourse };
