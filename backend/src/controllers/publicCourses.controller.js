const {
    findPublicCourses,
    findPublicCourseById,
    createPublicCourse,
    updatePublicCourseById,
    deletePublicCourseById
} = require("../repositories/publicCourses.repository");

const ALLOWED_LEVELS = ["beginner", "intermediate", "advanced"];

function parseId(value)
{
    const id = Number(value);
    return Number.isInteger(id) && id > 0 && id <= 2147483647 ? id : null;
}

function validateCourseInput(body)
{
    const title = body?.title;
    const level = body?.level;
    if (typeof title !== "string" || !title.trim() || title.trim().length > 120 || title.includes("\0"))
    {
        return { error: "Title must be 1-120 characters" };
    }
    if (!ALLOWED_LEVELS.includes(level))
    {
        return{ error: "Level must be beginner, intermediate, or advanced" };
    }
    return { title: title.trim(), level };
}

function canManageCourse(user, course)
{
    return user.role === "ADMIN" || course.teacherId === user.id;
}

async function listCourses(req, res, next)
{
    const page = req.query.page === undefined ? 1 : Number(req.query.page);
    const limit  = req.query.limit === undefined ? 10 : Number(req.query.limit);
    const level = req.query.level;
    if (!Number.isInteger(page) || page < 1 || !Number.isInteger(limit) || limit < 1 || limit > 50)
    {
        return res.status(400).json({ error: "Invalid page or limit" });
    }
    if (level !== undefined && !ALLOWED_LEVELS.includes(level))
    {
        return res.status(400).json({ error: "Invalid level" });
    }
    try
    {
        const { courses, total } = await findPublicCourses({
            level,
            skip: (page - 1) * limit,
            take: limit
        });
        return res.status(200).json({
            courses,
            pagination: { page, limit, total, totalPages: Math.ceil(total / limit) }
        });
    }
    catch (error)
    {
        return next(error);
    }
}

async function getCourse(req, res, next)
{
    const id = parseId(req.params.id);
    if (!id)
    {
        return res.status(400).json({ error: "Invalid course id" });
    }
    try
    {
        const course = await findPublicCourseById(id);
        if (!course)
        {
            return res.status(404).json({ error: "Course not found" });
        }
        return res.status(200).json({ course })
    }
    catch (error)
    {
        return next(error);
    }
}

async function postCourse(req, res, next)
{
    if (req.user.type !== "TEACHER" && req.user.role !== "ADMIN")
    {
        return res.status(403).json({ error: "Only teachers or admins can create courses "});
    }
    const input = validateCourseInput(req.body);
    if (input.error)
    {
        return res.status(400).json({ error: input.error });
    }
    try
    {
        const course = await createPublicCourse({
            title: input.title,
            level: input.level,
            teacherId: req.user.id
        });
        return res.status(201).json({ course });
    }
    catch (error)
    {
        return next(error);
    }
}

async function putCourse(req, res, next)
{
    const id = parseId(req.params.id);
    if (!id)
    {
        return res.status(400).json({ error: "Invalid course id" });
    }
    const input = validateCourseInput(req.body);
    if (input.error)
    {
        return res.status(400).json({ error: input.error });
    }
    try
    {
        const existing = await findPublicCourseById(id);
        if (!existing)
        {
            return res.status(404).json({ error: "Course not found" });
        }
        if (!canManageCourse(req.user, existing))
        {
            return res.status(403).json({ error: "Forbidden" });
        }
        const course = await updatePublicCourseById(id, input);
        return res.status(200).json({ course });
    }
    catch (error)
    {
        return next(error);
    }
}

async function deleteCourse(req, res, next)
{
    const id = parseId(req.params.id);
    if (!id)
    {
        return res.status(400).json({ error: "Invalid course id" });
    }
    try
    {
        const existing = await findPublicCourseById(id);
        if (!existing)
        {
            return res.status(404).json({ error: "Course not found" });
        }
        if (!canManageCourse(req.user, existing))
        {
            return res.status(403).json({ error: "Forbidden" });
        }
        await deletePublicCourseById(id);
        return res.status(200).json({ message: "Course deleted", id });
    }
    catch (error)
    {
        return next(error);
    }
}

module.exports = { listCourses, getCourse, postCourse, putCourse, deleteCourse };