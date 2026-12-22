
const {prisma} = require("../config/prisma");
async function getCourseById(courseId)
{
    const course = prisma.course.findUnique({
        where:{
            id: courseId 
        }
    });
    return course;
}

async function getAllCourses()
{
    const courses = await prisma.course.findMany({
        include: {
            teacher: { select: { username: true, firstName: true, lastName: true } }
        }
    });
    return courses;
} 

async function getAllCoursesByTeacherId(teacherId, level, search, order, skip, take)
{
    const courses = await prisma.course.findMany({
        where :{
            teacherId: teacherId,
            level: level,
            title:{
                contains: search,
                mode: "insensitive"
            },
        },

        orderBy: order !== undefined ? {
            title: order
        }: undefined,

        skip:skip,
        take:take
    });
    return courses;
} 

async function getCourseByLevel(teacherId, level)
{
    return  await prisma.course.findMany({
        where:{
            teacherId: teacherId, 
            level: level
        }
    });
}

async function addCourseToCourses(teacherId, title, level)
{
    const result = await prisma.course.create({
        data: {
            title: title,
            level: level,
            teacherId: teacherId
        }
    });
    return result;
}

async function UpdateCourseByTeacherId(teacherId, courseId, title, level)
{
    const result = await prisma.course.update({
        where : {
            id: courseId,
            teacherId : teacherId
        },
        data: {
            title: title,
            level: level
        }
    });

    return result;
}

async function deleteCourseByTeacherId(teacherId, courseId)
{
    const result = await prisma.course.delete({
        where:{
            id : courseId,
            teacherId: teacherId
        },
    });

    return result;
}

async function getFilesByCourseId(courseId)
{
   const files = await prisma.file.findMany({
        where:{
            lesson:{
                courseId: courseId
            }  
        }
   });

   return files;
}

module.exports ={
    getAllCourses, getAllCoursesByTeacherId, addCourseToCourses, UpdateCourseByTeacherId, deleteCourseByTeacherId, getCourseById
    , getCourseByLevel, getFilesByCourseId
};
