const {
    getAdminOverview,
    getLogins,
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

const { adminUpdateSchema, formatIssues } = require("../validators/authSchemas");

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

async function logins(req, res, next) {
    try {
        return res.json(await getLogins());
    } catch (error) {
        return next(error);
    }
}

async function sendPage(req, res, next, list) {
    const page = Number(req.query.page ?? 1);
    const pageSize = Number(req.query.pageSize ?? 10);
    if (!Number.isSafeInteger(page) || page < 1 ||
        !Number.isSafeInteger(pageSize) || pageSize < 1 || pageSize > 20) {
        return res.status(400).json({ error: "Invalid query parameters" });
    }
    try {
        const includeNext = req.query.pagination === "true";
        const rows = await list({ page, pageSize, includeNext });
        if (!includeNext) return res.json(rows);
        return res.json({ rows: rows.slice(0, pageSize), hasNext: rows.length > pageSize });
    } catch (error) {
        return next(error);
    }
}

function getReports(req, res, next) {
    return sendPage(req, res, next, getAdminReports);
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

function getUsers(req, res, next) {
    return sendPage(req, res, next, listUsers);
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
        if (req.user.role === "MODERATOR" && user.role !== "USER") {
            return res.status(403).json({ error: "Moderators can only view regular user profiles" });
        }
        return res.json(user);
    } catch (error) {
        return next(error);
    }
}


async function editUser(req, res, next) {
    const userId = req.params.id;
    if (!UUID_PATTERN.test(userId)) return res.status(400).json({ error: "Invalid user id" });
    if (userId === req.user.id) return res.status(400).json({ error: "You cannot change your own account status or role" });
    const parsed = adminUpdateSchema.safeParse(req.body);
    if (!parsed.success) {
        return res.status(400).json({ error: "Validation failed", details: formatIssues(parsed.error) });
    }
    const data = parsed.data;
    if (data.bio === "") data.bio = null;
    try {
        const target = await getManagedUser(userId);
        if (!target) return res.status(404).json({ error: "User not found" });
        if (target.role === "ADMIN") return res.status(403).json({ error: "Admin accounts cannot be managed here" });
        if (req.user.role === "MODERATOR" && (target.role !== "USER" || data.role !== undefined || data.type !== undefined)) {
            return res.status(403).json({ error: "Moderators can only edit regular user profiles and status, excluding roles and account types" });
        }
        if (Object.entries(data).every(([key, value]) => target[key] === value)) {
            return res.status(400).json({ error: "No changes detected" });
        }
        const result = await updateUser(userId, data, req.user.role);
        if (!result.count) return res.status(404).json({ error: "User not found" });
        return res.json({ message: "User updated successfully" });
    } catch (error) {
        if (error.code === "P2002") return res.status(409).json({ error: "Username already exists" });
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
        await deleteUser(userId);
        return res.json({ message: "User deleted" });
    } catch (error) {
        return next(error);
    }
}

function getCourses(req, res, next) {
    return sendPage(req, res, next, listCourses);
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

module.exports = { logins, getOverview, getReports, editReport, getUsers, addUser, getUser, editUser, removeUser, getCourses, getCourse, editCourse, removeCourse };
