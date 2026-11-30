const {prisma}=require("../config/prisma");

async function getStudentCourseProgress(studentId, courseId)
{
    const progress= await prisma.lessonProgress.findUnique({
        where:{
            studentId_courseId:{
                courseId: courseId,
                studentId: studentId
            }
        }
    });
    return progress;
}


async function createStudentCourseProgress(studentId, courseId) {
    const progress= await prisma.lessonProgress.create({
        data:{
            studentId,
            courseId
        }
    })
    return progress;
}

async function updateStudentCourseProgress(studentId, courseId, progress) {

    const checkProgress = await prisma.lessonProgress.findUnique({
        where: {
            studentId_courseId:{
                courseId, studentId
            }
        }
    });
    if (!checkProgress)
        return null
    const newProgress = await prisma.lessonProgress.update({
        where:{
            studentId_courseId:{
                courseId,
                studentId
            }
            
        },
        data:{
            progress:  progress
        }
    });
    return newProgress;
}

module.exports={
    getStudentCourseProgress, createStudentCourseProgress,
    updateStudentCourseProgress
};