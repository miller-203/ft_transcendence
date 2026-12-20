const assert = require("node:assert/strict");
const crypto = require("node:crypto");

const BASE_URL = process.env.API_BASE_URL || "https://localhost/api";
const ORIGIN = process.env.SITE_ORIGIN || new URL(BASE_URL).origin;

let passed = 0;
let failed = 0;
let teacherCookie;
let studentCookie;
let teacher2Cookie;
let courseId;
let lessonId;
let fileId;

const image = Buffer.from(
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jRZkAAAAASUVORK5CYII=",
    "base64"
);

async function request(method, path, cookie, body) {
    const headers = { Origin: ORIGIN };

    if (cookie)
        headers.Cookie = cookie;

    if (body !== undefined && !(body instanceof FormData)) {
        headers["Content-Type"] = "application/json";
        body = JSON.stringify(body);
    }

    const response = await fetch(BASE_URL + path, {
        method,
        headers,
        body
    });

    const bytes = Buffer.from(await response.arrayBuffer());

    let data;

    try {
        data = JSON.parse(bytes.toString());
    } catch {
        data = bytes;
    }

    return {
        status: response.status,
        data,
        bytes,
        cookie: response.headers.getSetCookie()
            .map(value => value.split(";")[0])
            .join("; ")
    };
}

async function test(name, method, path, expected, cookie, body) {
    try {
        const result = await request(method, path, cookie, body);

        const allowed = Array.isArray(expected)
            ? expected
            : [expected];

        assert.ok(
            allowed.includes(result.status),
            `Expected ${allowed.join(" or ")}, received ${result.status}`
        );

        passed++;
        console.log(`PASS | ${name} | ${result.status}`);
        return result;

    } catch (error) {
        failed++;
        console.log(`FAIL | ${name} | ${error.message}`);
        return null;
    }
}

async function register(type, prefix) {
    const username = prefix + crypto.randomBytes(4).toString("hex");

    const result = await request("POST", "/auth/register", null, {
        firstName: "Test",
        lastName: type,
        username,
        email: `${username}@test.com`,
        password: "TestPass123!",
        type
    });

    assert.equal(result.status, 201);
    assert.ok(result.cookie);

    return result.cookie;
}

function imageForm() {
    const form = new FormData();

    form.append(
        "attachment",
        new Blob([image], { type: "image/png" }),
        "test.png"
    );

    return form;
}

async function main() {
    try {
        console.log("\n=== SETUP ===");

        teacherCookie = await register("TEACHER", "t");
        teacher2Cookie = await register("TEACHER", "u");
        studentCookie = await register("STUDENT", "s");

        const course = await request(
            "POST", "/courses", teacherCookie,
            {
                title: "Public Articles Test",
                level: "beginner"
            }
        );

        assert.equal(course.status, 201);
        courseId = course.data.id;

        const lesson = await request(
            "POST",
            `/lessons/${courseId}/lessons`,
            teacherCookie,
            {
                title: "Test Article",
                content: "# Public Article\n\nHello World"
            }
        );

        assert.equal(lesson.status, 201);
        lessonId = lesson.data.id;

        const file = await request(
            "POST",
            `/lessons/${lessonId}/files`,
            teacherCookie,
            imageForm()
        );

        assert.equal(file.status, 201);
        fileId = file.data.id;

        console.log("Setup successful");

        const lessonList = `/lessons/${courseId}/lessons`;
        const article = `${lessonList}/${lessonId}`;
        const files = `/lessons/${lessonId}/files`;
        const filePath = `${files}/${fileId}`;
        const progress = `/courses/${courseId}/progress`;

        console.log("\n=== PUBLIC COURSES ===");

        await test("Guest course catalog",
            "GET", "/courses/catalog", 200);

        await test("Guest single course",
            "GET", `/courses/${courseId}`, 200);

        await test("Guest teacher dashboard",
            "GET", "/courses", 401);

        await test("Teacher dashboard",
            "GET", "/courses", 200, teacherCookie);

        await test("Student teacher dashboard",
            "GET", "/courses", 403, studentCookie);

        console.log("\n=== PUBLIC ARTICLES ===");

        await test("Guest lesson list",
            "GET", lessonList, 200);

        await test("Guest article reading",
            "GET", article, 200);

        await test("Student without enrollment",
            "GET", article, 200, studentCookie);

        await test("Another teacher reading",
            "GET", article, 200, teacher2Cookie);

        console.log("\n=== PUBLIC FILES ===");

        await test("Guest file list",
            "GET", files, 200);

        const preview = await test("Guest image preview",
            "GET", `${filePath}/preview`, 200);

        const download = await test("Guest image download",
            "GET", `${filePath}/download`, 200);

        await test("Student image preview without enrollment",
            "GET", `${filePath}/preview`, 200, studentCookie);

        if (preview && download) {
            if (preview.bytes.equals(image) &&
                download.bytes.equals(image)) {
                passed++;
                console.log("PASS | Image integrity");
            } else {
                failed++;
                console.log("FAIL | Image integrity");
            }
        }

        console.log("\n=== ARTICLE WRITE PROTECTION ===");

        await test("Guest cannot create article",
            "POST", lessonList, 401, null,
            { title: "Invalid", content: "Invalid" });

        await test("Guest cannot update article",
            "PATCH", article, 401, null,
            { title: "Invalid update" });

        await test("Guest cannot delete article",
            "DELETE", article, 401);

        await test("Student cannot create article",
            "POST", lessonList, 403, studentCookie,
            { title: "Invalid", content: "Invalid" });

        await test("Student cannot update article",
            "PATCH", article, 403, studentCookie,
            { title: "Invalid update" });

        await test("Student cannot delete article",
            "DELETE", article, 403, studentCookie);

        await test("Non-owner teacher cannot update article",
            "PATCH", article, [403, 404], teacher2Cookie,
            { title: "Invalid update" });

        await test("Non-owner teacher cannot delete article",
            "DELETE", article, [403, 404], teacher2Cookie);

        await test("Owner can update article",
            "PATCH", article, 200, teacherCookie,
            { title: "Updated Public Article" });

        console.log("\n=== FILE WRITE PROTECTION ===");

        await test("Guest cannot upload",
            "POST", files, 401, null, imageForm());

        await test("Guest cannot delete file",
            "DELETE", filePath, 401);

        await test("Student cannot upload",
            "POST", files, 403, studentCookie, imageForm());

        await test("Student cannot delete file",
            "DELETE", filePath, 403, studentCookie);

        await test("Non-owner teacher cannot upload",
            "POST", files, 403, teacher2Cookie, imageForm());

        await test("Non-owner teacher cannot delete file",
            "DELETE", filePath, 403, teacher2Cookie);

        console.log("\n=== REMOVED PROGRESS ENDPOINTS ===");

        await test("Progress GET removed",
            "GET", progress, 404, studentCookie);

        await test("Progress POST removed",
            "POST", progress, 404, studentCookie);

        await test("Progress PATCH removed",
            "PATCH", progress, 404, studentCookie,
            { progress: 50 });

        console.log("\n=== DELETION ===");

        await test("Owner can delete file",
            "DELETE", filePath, 200, teacherCookie);

        await test("Deleted file unavailable",
            "GET", `${filePath}/preview`, 404);

        await test("Owner can delete article",
            "DELETE", article, [200, 204], teacherCookie);

        await test("Deleted article unavailable",
            "GET", article, 404);

    } catch (error) {
        failed++;
        console.error("Fatal error:", error.message);

    } finally {
        if (courseId && teacherCookie) {
            try {
                const result = await request(
                    "DELETE",
                    `/courses/${courseId}`,
                    teacherCookie
                );

                console.log("\nCleanup status:", result.status);
            } catch (error) {
                console.error("Cleanup failed:", error.message);
            }
        }

        console.log("\n=== SUMMARY ===");
        console.log("Passed:", passed);
        console.log("Failed:", failed);
        console.log("Total:", passed + failed);

        process.exitCode = failed > 0 ? 1 : 0;
    }
}

main();
