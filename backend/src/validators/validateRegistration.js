const { registerSchema, formatIssues } = require("./authSchemas");

function validateRegister(req, res, next) {
    const result = registerSchema.safeParse(req.body ?? {});
    if (!result.success) {
        return res.status(400).json({ error: "Validation failed", details: formatIssues(result.error) });
    }

    req.body = {
        ...result.data,
        bio: result.data.bio || null,
        avatar: result.data.avatar || "/avatars/avatar-1.svg",
    };
    return next();
}

module.exports = { validateRegister };
