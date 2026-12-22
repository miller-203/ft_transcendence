const fs = require("fs/promises");
const path = require("path");
const { prisma } = require("../config/prisma");
const { uploadPath } = require("../middlewares/upload.middleware");
const { deleteUploadedAvatar } = require("./user.avatar.service");

async function deleteUserAndUploads(userId, where = { id: userId }) {
    const user = await prisma.user.findUnique({
        where: { id: userId },
        select: {
            avatar: true,
            courses: { select: { lessons: { select: { files: { select: { storedName: true } } } } } },
        },
    });
    if (!user) return false;

    const deleted = await prisma.user.deleteMany({ where });
    if (deleted.count === 0) return false;

    const storedNames = user.courses.flatMap((course) =>
        course.lessons.flatMap((lesson) => lesson.files.map((file) => file.storedName)),
    );
    await Promise.all(storedNames.map(async (storedName) => {
        try {
            await fs.unlink(path.join(uploadPath, storedName));
        } catch (error) {
            if (error.code !== "ENOENT") console.error("File cleanup failed:", storedName, error);
        }
    }));
    await deleteUploadedAvatar(user.avatar);
    return true;
}

module.exports = { deleteUserAndUploads };
