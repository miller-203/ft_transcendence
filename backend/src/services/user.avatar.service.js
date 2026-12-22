const fs = require("fs/promises");
const path = require("path");
const { prisma } = require("../config/prisma");
const { avatarPath } = require("../middlewares/uploadAvatar.middleware");

async function deleteUploadedAvatar(avatar)
{
    if (!avatar)
        return;

    const avatarPattern = /^\/api\/avatars\/([a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}(?:\.(?:png|jpg|jpeg))?)$/i;

    const match = avatar.match(avatarPattern);

    if (!match)
        return;

    const filePath = path.join(avatarPath, match[1]);

    try {
        const user = await prisma.user.findFirst({
            where: { avatar: avatar },
            select: { id: true }
        });

        if (user)
            return;

        await fs.unlink(filePath);

    } catch (error) {
        if (error.code !== "ENOENT")
            console.error("Avatar cleanup failed:", error);
    }
}

module.exports = {
    deleteUploadedAvatar
};