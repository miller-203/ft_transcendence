const { findCourseById, createCourse, updateCourse, deleteCourseById, validateGetCourse, getAllCoursesService} = require("../services/courses.services");
const { isValidId } = require("../validators/validateId");

const allowLevels = [
    "beginner",
    "intermediate",
    "advanced"
];

async function getCourses(req, res){
    const {
        level,
        search,
        sort,
        order,
        page,
        limit
    } = req.query;

    if ([level, search, sort, order].some((value) => typeof value === "string" && value.includes("\0"))) {
        return res.status(400).json({ error: "bad request" });
    }

    const teacherId = req.user.id;
    const result = await validateGetCourse(
        teacherId,
        level,
        search,
        sort,
        order,
        page,
        limit
    );

    if (result === undefined) {
        return res.status(400).json({
            error: "bad request"
        });
    }

    return res.status(200).json(result);
};

async function getCoursebyId(req, res) {
    const id = Number(req.params.id);

    if (!isValidId(id)) {
        return res.status(400).json({
            error: "Bad request"
        });
    }

    const result = await findCourseById(id);

    if (!result) {
        return res.status(404).json({
            error: "Course not found"
        });
    }

    // Exclude the ID from the response
    const { id: courseId, ...course } = result;

    return res.status(200).json(course);
}

async function postCourse(req, res, next) {
    const { title, level } = req.body ?? {};

    if (!title || !level) {
        return res.status(400).json({
            error: "Title and level are required"
        });
    }

    if (
        typeof title !== "string" ||
        typeof level !== "string" ||
        !title.trim() ||
        title.trim().length > 120 ||
        title.includes("\0") || level.includes("\0") ||
        !allowLevels.includes(level)
    ) {
        return res.status(400).json({
            error: "Bad request"
        });
    }

    const teacherId = req.user.id;

    try {
        const temp = await createCourse(teacherId, title, level );

        return res.status(201).json(temp);
    }
    catch (error) {
        next(error);
    }
}

async function patchCourse(req, res) {

    const id = Number(req.params.id);
    const teacherId = req.user.id;

    if (!isValidId(id))
            return res.status(400).json({
                error: "bad request"
            });
    // Validate title if it was provided
    const { title, level } = req.body ?? {};
    if (title === undefined && level === undefined) {
        return res.status(400).json({
            error: "At least one field is required"
        });
    }

    if (title !== undefined) {
        if (typeof title !== "string" ||
             title.length === 0 ||
                !title.trim() || title.trim().length > 120 || title.includes("\0")) {
            return res.status(400).json({
                error: "bad request"
            });
        }
    }

    if (level !== undefined) {
        if (typeof level !== "string" ||
             level.length === 0 || 
                !level.trim() || level.includes("\0")) {
            return res.status(400).json({
                error: "bad request"
            });
        }

        if (!allowLevels.includes(level)) {
            return res.status(400).json({
                error: "bad request"
            });
        }
    }

    const result = await updateCourse(teacherId, id, title, level);

    if (!result) {
        return res.status(404).json({
            error: "course not found"
        });
    }

    return res.status(200).json(result);
};

async function deleteCourse(req, res, next) {

    const id = Number(req.params.id);
    if (!isValidId(id))
            return res.status(400).json({
                error: "bad request"
            });
    
    const teacherId = req.user.id;
    
    try{

        const result = await deleteCourseById(teacherId, id);
        if (!result)
            return res.status(404).json({
                "error":"Course not found"
            });

        res.status(204).send();
    }
    catch (error)
    {
        next(error);
    }
};

async function getPublicCourses(req, res, next){

    try {

        const courses = await getAllCoursesService();
        return res.status(200).json(courses);

    } catch (error) {

        next(error);
    }
}

module.exports = {
    getPublicCourses,
    getCourses,
    getCoursebyId,
    patchCourse,
    postCourse,
    deleteCourse
    };
