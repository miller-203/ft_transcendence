
function requireStudent(req, res, next)
{
    if (req.user?.role === "STUDENT")
        return next();
    return res.status(403).json({
        error: "Forbidden"
    });
}

module.exports = {
    requireStudent 
};