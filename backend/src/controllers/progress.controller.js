const {getStudentProgress, createStudentProgress, updateStudentProgress} = require("../services/progress.service");

async function getProgress(req, res, next)
{
    const studentId = req.user?.id;
    const courseId = Number(req.params?.id);

    if (!Number.isInteger(courseId) || courseId <= 0)
        return res.status(400).json({
            error: "Bad request"
        });
    
    try
    {
        const progress = await getStudentProgress(studentId, courseId);
        if (!progress) 
            return res.status(404).json({
                error:"Progress not found"
            });
        return res.status(200).json(progress);
    }
    catch(error){
        next(error);
    }
}

async function createProgress(req, res, next)
{
    const studentId = req.user?.id;
    const courseId = Number(req.params?.id);

    if (!Number.isInteger(courseId) || courseId <= 0)
        return res.status(400).json({
            error: "Bad request"
        });
    
    try
    {
        const progress = await createStudentProgress(studentId, courseId);
        return res.status(201).json(progress);
    }
    catch(error){
        next(error);
    }
}

async function updateProgress(req, res, next)
{
    const studentId = req.user?.id;
    const courseId = Number(req.params?.id);
    const progress  = req.body.progress;

    if (!Number.isInteger(courseId) || courseId <= 0)
        return res.status(400).json({
            error: "Bad request"
        });
    
    try
    {
        const updatedProgress = await updateStudentProgress(studentId, courseId, progress);
        if (updatedProgress === null)
        {
            return res.status(404).json({
                error: "Progress record not found"
            });
        }
        return res.status(200).json(updatedProgress);
    }
    catch(error){
        next(error);
    }
}
 
module.exports={
    getProgress, createProgress, updateProgress
};