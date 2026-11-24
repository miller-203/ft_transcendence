const { getCourseById, addCourseToCourses, UpdateCourseByTeacherId, getCourseByLevel,  getCoursesByFiltering, getCoursesByOrder, getCourseByLimitPage, getAllCoursesByTeacherId, deleteCourseByTeacherId} = require("../repositories/courses.repository");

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

    const result = await deleteCourseByTeacherId(teacherId, id);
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
){
    let result = await getAllCoursesByTeacherId(teacherId);

    // Level
    if (level !== undefined) {
        if (!allowedLevels.includes(level))
            return undefined;
        result = getCourseByLevel(result, level);
    }

    // Search
    if (search !== undefined) {
        result = getCoursesByFiltering(result, search);
    }

    // Sorting
    if (sort !== undefined) {
        if (sort !== "title")
            return undefined;

        if (order !== undefined) {
            if (order !== "asc" && order !== "desc")
                return undefined;
        }

        result = getCoursesByOrder(result, order);
    }
    else if (order !== undefined) {
        return undefined;
    }

    // Pagination
    if (page !== undefined) {
        const pageNumber = Number(page);

        if (!Number.isInteger(pageNumber) || pageNumber <= 0)
            return undefined;

        let limitNumber = 10;

        if (limit !== undefined) {
            limitNumber = Number(limit);

            if (!Number.isInteger(limitNumber) || limitNumber <= 0)
                return undefined;
        }

        const startIndex = (pageNumber - 1) * limitNumber;
        const endIndex = startIndex + limitNumber;
        result = getCourseByLimitPage(result, startIndex, endIndex);
    }
    else if (limit !== undefined) {
        return undefined;
    }

    return result;
};

module.exports = {
    findCourseById,
    createCourse,
    updateCourse,
    deleteCourseById,
    validateGetCourse
};