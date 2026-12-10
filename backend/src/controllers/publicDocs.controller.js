function getDocs(req, res)
{
    return res.status(200).json({
        name: "LearnHub Public API",
        version: "1.0.0",
        basePath: "/api/public",
        authentication: {
            type: "API Key",
            header: "x-api-key",
            howToGet: "Log in to LearnHub and call POST /api/keys. The browser session uses an HttpOnly cookie."
        },
        rateLimit: {
            windowSeconds: 60,
            maxRequests: 30
        },
        endpoints: [
            {
                method: "GET",
                path: "/api/public/courses",
                description: "List courses with optional pagination and level filter",
                query: { page: "number >= 1" , limit: "1-50", level: "beginner | intermediate | advanced" }
            },
            {
                method: "GET",
                path: "/api/public/courses/:id",
                description: "Get one course with its teacher and lessons"
            },
            {
                method: "POST",
                path:"/api/public/courses",
                description: "Create a course (TEACHER or ADMIN key required)",
                body: { title: "string (1-120)", level: "beginner | intermediate | advanced" }
            },
            {
                method: "PUT",
                path:"/api/public/courses/:id",
                description: "Update a course you own (TEACHER owner or ADMIN)",
                body: { title: "string (1-120)", level: "beginner | intermediate | advanced" }
            },
            {
                method: "DELETE",
                path:"/api/public/courses/:id",
                description: "Delete a course you own (TEACHER owner or ADMIN)",
            }
        ]
    });
}

module.exports = { getDocs };
