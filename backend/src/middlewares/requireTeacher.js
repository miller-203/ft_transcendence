
function requireTeacher(req, res, next)
{
    if (req.user?.type !== "TEACHER")
    {
        return res.status(403).json({
            error: "Forbidden"
        });
    }

    next();
}

module.exports = { requireTeacher};