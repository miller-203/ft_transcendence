
function errorHandler(error, req, res, next)
{
    if (res.headersSent){
        return next(error);
    }

    if (error.code === "P2003")
    {
        return res.status(409).json({
            error: "Resource has related records"
        });
    }

    if (error.code === "P2002")
    {
        return res.status(409).json({ error: "A record with these unique values already exists" });
    }

    if (error.code === "P2025")
    {
        return res.status(404).json({
            error: "Resource not found"
        });
    }
    if (error.code === "P2002")
    {
        return res.status(409).json({
            error: "Resource already exists"
        });
    }
    if (error.status === 400 || error.status === 404)
    {
        return res.status(error.status).json({
            error: error.message
        });
    }
    console.error(error);
    return res.status(500).json({
        error: "Internal Server Error"
    });

}

module.exports = {
    errorHandler
}
