const fs = require("fs/promises");
const path = require("path");
const {uploadPath} = require("../middlewares/upload.middleware");

const { getCourseById, addCourseToCourses, UpdateCourseByTeacherId, getAllCoursesByTeacherId, deleteCourseByTeacherId, getFilesByCourseId, getAllCourses} = require("../repositories/courses.repository");
const { isValidCourse } = require("../repositories/lessons.repository");

const { isValidId } = require("../validators/validateId");


async function findCourseById(id) {

    const result = await getCourseById(id);
    return result;
};

async function createCourse(teacherId, title, level) {
    
    const newCourse = await addCourseToCourses(teacherId, title, level);
    return newCourse;
};

async function updateCourse (teacherId, courseId, lessonId, title, level) {

    return await UpdateCourseByTeacherId(teacherId, courseId, lessonId, title, level);
};

async function deleteCourseById(teacherId, id) {

    const course = await isValidCourse(teacherId, id);
    if (!course)
        return null;
    const files = await getFilesByCourseId(id);
    const result = await deleteCourseByTeacherId(teacherId, id);
    if (result)
    {
        for (const file of files)
        {
            const filePath = path.join(uploadPath, file.storedName);
            try {
                await fs.unlink(filePath);
            } catch (error) {
                console.error("File cleanup failed:", file.storedName, error);
            }
        }
    }
    return result;
};

const allowedLevels = [
    "beginner",
    "intermediate",
    "advanced"
];

async function validateGetCourse(
    teacherId,
    level,
    search,
    sort,
    order,
    page,
    limit
) {
    // Level validation
    if (level !== undefined && !allowedLevels.includes(level))
        return undefined;

    let limitNumber = 10;
    let pageNumber = 1;
    let skip;
    let take;

    // Pagination validation
    if (page !== undefined) {

        pageNumber = Number(page);

        if (!isValidId(pageNumber))
            return undefined;

        if (limit !== undefined) {
            limitNumber = Number(limit);

            if (!isValidId(limitNumber) || limitNumber > 50)
                return undefined;
        }

        skip = (pageNumber - 1) * limitNumber;

        if (skip > 2147483647)
            return undefined;

        take = limitNumber;
    }
    else if (limit !== undefined)
        return undefined;

    // Sorting validation
    if (sort !== undefined) {

        if (sort !== "title")
            return undefined;

        if (order === undefined)
            order = "asc";
        else {
            if (order !== "asc" && order !== "desc")
                return undefined;
        }
    }
    else if (order !== undefined)
        return undefined;

    const result = await getAllCoursesByTeacherId(
        teacherId,
        level,
        search,
        order,
        skip,
        take
    );

    return result;
}

async function getAllCoursesService()
{
    return getAllCourses();
}

module.exports = {
    findCourseById,
    createCourse,
    updateCourse,
    deleteCourseById,
    validateGetCourse,
    getAllCoursesService
};