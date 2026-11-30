const { getCourseById, addCourseToCourses, UpdateCourseByTeacherId, getAllCoursesByTeacherId, deleteCourseByTeacherId} = require("../repositories/courses.repository");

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

     
    // Level
    if (level !== undefined && !allowedLevels.includes(level))
            return undefined;

    let limitNumber = 10;
    let pageNumber = 1;
    let skip;
    let take;
    if (page !== undefined) {
        pageNumber = Number(page);

        if (!Number.isInteger(pageNumber) || pageNumber <= 0)
            return undefined;


        if (limit !== undefined) {
            limitNumber = Number(limit);

            if (!Number.isInteger(limitNumber) || limitNumber <= 0)
                return undefined;
        }
        skip = (pageNumber - 1) * limitNumber;
        take = limitNumber;
    }
    else if (limit !== undefined)
        return undefined;

    if (sort !== undefined) {
        if (sort !== "title")
            return undefined;

        if (order === undefined)
            order = "asc";
        else  {
            if (order !== "asc" && order !== "desc")
                return undefined;
        }
    }
    else if (order !== undefined)
        return undefined;

    let result = await getAllCoursesByTeacherId(teacherId, level, search, order,skip, take);


    return result;
};

module.exports = {
    findCourseById,
    createCourse,
    updateCourse,
    deleteCourseById,
    validateGetCourse
};