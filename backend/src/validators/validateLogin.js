const { loginSchema, formatIssues } = require("./authSchemas");

function validateLogin(req, res, next) {
    const body = req.body ?? {};
    const parsed = loginSchema.safeParse({
        identifier: body.identifier ?? body.username ?? body.email,
        password: body.password,
    });
    if (!parsed.success) {
        return res.status(400).json({ error: "Validation failed", details: formatIssues(parsed.error) });
    }
    req.body = parsed.data;
    return next();
}

module.exports = { validateLogin };
