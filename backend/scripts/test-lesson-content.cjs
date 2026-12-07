const assert = require("node:assert/strict");

const BASE_URL = process.env.API_URL || "http://localhost:8000/api";
const suffix = Date.now();

let passed = 0;
let failed = 0;

async function request(method, path, token, body) {
    const headers = {
        "Content-Type": "application/json"
    };

    if (token)
        headers.Authorization = `Bearer ${token}`;

    const response = await fetch(`${BASE_URL}${path}`, {
        method,
        headers,
        body: body === undefined ? undefined : JSON.stringify(body)
    });

    const data = await response.json();
if (response.status >= 400) {
    console.log("Method:", method);
    console.log("Path:", path);
    console.log("Status:", response.status);
    console.log("Response:", data);
}
    return {
        status: response.status,
        data
    };
}

async function test(name, method, path, token, body, expected) {
    const result = await request(method, path, token, body);

    try {
        assert.equal(result.status, expected);
        passed++;
        console.log(`[PASS] ${name} - ${result.status}`);
    } catch {
        failed++;
        console.log(`[FAIL] ${name}`);
        console.log(`Expected: ${expected}, Received: ${result.status}`);
        console.log(result.data);
    }

    return result;
}

async function createUser(type, prefix) {
const username = `${prefix.slice(0, 3)}${suffix.toString(36).slice(-7)}`;
    const email = `${username}@test.com`;
    const password = "TestPass123!";

    const registration = await request("POST", "/auth/register", null, {
        firstName: "Test",
        lastName: prefix,
        username,
        email,
        password,
        type
    });

    assert.equal(registration.status, 201);

    const login = await request("POST", "/auth/login", null, {
        email,
        password
    });

    assert.equal(login.status, 200);
    assert.ok(login.data.token);

    return login.data.token;
}

async function main() {
    console.log("\n=== SETUP ===");

    const teacher = await createUser("TEACHER", "teacher");
    const otherTeacher = await createUser("TEACHER", "other");
    const student = await createUser("STUDENT", "student");

    const course = await request("POST", "/courses", teacher, {
        title: "Lesson Content Test",
        level: "beginner"
    });

    assert.equal(course.status, 201);
    const courseId = course.data.id;

    const lesson = await request(
        "POST",
        `/lessons/${courseId}/lessons`,
        teacher,
        {
            title: "Test Lesson",
            content: "Integration testing"
        }
    );

    assert.equal(lesson.status, 201);

    const lessonId = lesson.data.id;
    const path = `/lessons/${lessonId}/contents`;

    const article = {
        title: "JavaScript Article",
        type: "ARTICLE",
        content: "Learn JavaScript",
        position: 1
    };

    const video = {
        title: "JavaScript Video",
        type: "VIDEO",
        content: "https://example.com/video",
        position: 2
    };

    console.log("\n=== AUTHENTICATION ===");

    await test("Guest GET", "GET", path, null, undefined, 401);
    await test("Guest POST", "POST", path, null, article, 401);
    await test("Invalid token", "GET", path, "invalid", undefined, 401);

    console.log("\n=== CRUD ===");

    const created = await test(
        "Create article", "POST", path, teacher, article, 201
    );

    assert.equal(created.status, 201);

    const contentPath = `${path}/${created.data.id}`;

    const createdVideo = await test(
        "Create video", "POST", path, teacher, video, 201
    );

    assert.equal(createdVideo.status, 201);

    const videoPath = `${path}/${createdVideo.data.id}`;

    await test("Get all", "GET", path, teacher, undefined, 200);
    await test("Get single", "GET", contentPath, teacher, undefined, 200);

    const updated = await test("Update title", "PATCH", contentPath, teacher, {
        title: "Updated Article"
    }, 200);

    assert.equal(updated.data.title, "Updated Article");
    assert.equal(updated.data.content, article.content);

    console.log("\n=== TEACHER OWNERSHIP ===");

    await test("Non-owner GET all", "GET", path, otherTeacher, undefined, 403);
    await test("Non-owner GET single", "GET", contentPath, otherTeacher, undefined, 403);
    await test("Non-owner POST", "POST", path, otherTeacher, article, 403);
    await test("Non-owner PATCH", "PATCH", contentPath, otherTeacher, {
        title: "Unauthorized update"
    }, 403);
    await test("Non-owner DELETE", "DELETE", contentPath, otherTeacher, undefined, 403);

    console.log("\n=== STUDENT PERMISSIONS ===");

    await test("Not enrolled GET all", "GET", path, student, undefined, 403);
    await test("Not enrolled GET single", "GET", contentPath, student, undefined, 403);

    await test(
        "Enroll student",
        "POST",
        `/courses/${courseId}/progress`,
        student,
        undefined,
        201
    );

    await test("Enrolled GET all", "GET", path, student, undefined, 200);
    await test("Enrolled GET single", "GET", contentPath, student, undefined, 200);
    await test("Student POST", "POST", path, student, article, 403);
    await test("Student PATCH", "PATCH", contentPath, student, {
        title: "Unauthorized update"
    }, 403);
    await test("Student DELETE", "DELETE", contentPath, student, undefined, 403);

    console.log("\n=== VALIDATION ===");

    await test("Invalid lesson ID", "GET", "/lessons/abc/contents", teacher, undefined, 400);
    await test("Missing lesson", "GET", "/lessons/2147483647/contents", teacher, undefined, 404);
    await test("Invalid content ID", "GET", `${path}/abc`, teacher, undefined, 400);
    await test("Missing content", "GET", `${path}/2147483647`, teacher, undefined, 404);

    await test("Empty POST", "POST", path, teacher, {}, 400);
    await test("Empty PATCH", "PATCH", contentPath, teacher, {}, 400);
    await test("Empty title", "PATCH", contentPath, teacher, { title: "" }, 400);
    await test("Invalid type", "PATCH", contentPath, teacher, { type: "AUDIO" }, 400);
    await test("Null type", "PATCH", contentPath, teacher, { type: null }, 400);
    await test("Invalid position", "PATCH", contentPath, teacher, { position: 0 }, 400);
    await test("Unknown field", "PATCH", contentPath, teacher, { lessonId: 999 }, 400);
    await test("Invalid video URL", "PATCH", videoPath, teacher, { content: "Hello" }, 400);
    await test("Invalid type change", "PATCH", contentPath, teacher, { type: "VIDEO" }, 400);

    await test("Valid type change", "PATCH", contentPath, teacher, {
        type: "VIDEO",
        content: "https://example.com/new-video"
    }, 200);

    console.log("\n=== DELETION ===");

    await test("Delete content", "DELETE", contentPath, teacher, undefined, 200);
    await test("Already deleted", "DELETE", contentPath, teacher, undefined, 404);
    await test("Get deleted content", "GET", contentPath, teacher, undefined, 404);
    await test("Delete video", "DELETE", videoPath, teacher, undefined, 200);
}

main()
    .catch(error => {
        failed++;
        console.error("\nFatal error:", error.message);
    })
    .finally(() => {
        console.log("\n=== SUMMARY ===");
        console.log(`Passed: ${passed}`);
        console.log(`Failed: ${failed}`);
        console.log(`Total:  ${passed + failed}`);

        process.exitCode = failed > 0 ? 1 : 0;
    });