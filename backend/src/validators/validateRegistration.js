const fs = require("fs");
const { registerSchema, formatIssues } = require("./authSchemas");

function validateRegister(req, res, next) {
    const result = registerSchema.safeParse(req.body ?? {});
    if (!result.success) {
        if (req.file) fs.unlink(req.file.path, () => {});
        return res.status(400).json({ error: "Validation failed", details: formatIssues(result.error) });
    }

    req.body = {
        ...result.data,
        bio: result.data.bio || null,
        avatar: req.file ? `/uploads/${req.file.filename}` : null,
    };
    return next();
}

module.exports = { validateRegister };
