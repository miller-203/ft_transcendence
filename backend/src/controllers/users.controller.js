const { getUserProfile, getUserFriend, addFriend, removeFriend, getAllUsersService, changeType, deleteAccount, editProfile, updateUserPassword, uploadUserAvatar} = require("../services/users.service");
const { z } = require("zod");
const { heartbeat } = require("../services/presence.service");
const { profileUpdateSchema } = require("../validators/authSchemas");

const uuidSchema = z.string().uuid();
const passwordUpdateSchema = z.object({
    oldPassword: z.string().min(1),
    newPassword: z.string().min(8).refine((value) => Buffer.byteLength(value, "utf8") <= 72),
}).strict();

function isUuid(value) {
    return uuidSchema.safeParse(value).success;
}

async function heartbeatById(req, res, next) {
    try {
        const result = await heartbeat(req.user.id);
        if (!result.count) return res.status(404).json({ error: "User not found" });
        return res.status(204).end();
    } catch (error) {
        return next(error);
    }
}

async function getProfileById(req, res) {
    const userId = req.params.id;
    if (!isUuid(userId)) {
        return res.status(400).json({
            error: "Invalid user id"
        });
    }
    try {
        const user = await getUserProfile(userId);

        if (user === undefined) {
            return res.status(404).json({
                error: "Not found"
            });
        }

        return res.status(200).json(user);
    }
    catch (error) {
        console.error("Get profile error:", error);

        return res.status(500).json({
            error: "Internal Server Error"
        });
    }
}

async function editProfileById(req, res) {
    const userId = req.user.id;
    if (!isUuid(userId)) {
        return res.status(400).json({ error: "Invalid user id" });
    }

    const parsed = profileUpdateSchema.safeParse(req.body);
    if (!parsed.success) {
        return res.status(400).json({ error: "Invalid profile data" });
    }

    try {
        const updatedUser = await editProfile(userId, parsed.data);

        if (!updatedUser) {
            return res.status(404).json({
                error: "Not found"
            });
        }

        return res.status(200).json(updatedUser);
    }
    catch (error) {
        if (error.code === "P2002") {
            return res.status(409).json({ error: "Username already exists" });
        }
        console.error("Edit profile error:", error);

        return res.status(500).json({
            error: "Internal Server Error"
        });
    }
}

async function deleteAccountById(req, res) {
    const userId = req.user.id;
    if (!isUuid(userId)) {
        return res.status(400).json({
            error: "Invalid user id"
        });
    }

    try {
        const deleted = await deleteAccount(userId);
        if (!deleted) {
            return res.status(404).json({ error: "Not found" });
        }

        return res.status(200).json({ message: "Account deleted successfully" });
    }
    catch (error) {
        if (error.code === "P2003") {
            return res.status(409).json({ error: "Related records are preventing this account from being deleted" });
        }
        console.error("Delete account error:", error);

        return res.status(500).json({
            error: "Internal Server Error"
        });
    }
}


async function getFriendById(req, res) {
    const userId = req.user?.id;
    if (!isUuid(userId)) {
        return res.status(400).json({ error: "Invalid user id" });
    }

    try {
        const friend = await getUserFriend(userId);

        if (friend === undefined) {
            return res.status(404).json({
                error: "Not found"
            });
        }

        return res.status(200).json(friend);
    }
    catch (error) {
        console.error("Get friend profile error:", error);

        return res.status(500).json({
            error: "Internal Server Error"
        });
    }
}

async function addFriendById(req, res) {
    const friendId = req.params.id;
    if (!isUuid(friendId)) {
        return res.status(400).json({ error: "Invalid user id" });
    }
    if (friendId === req.user.id) {
        return res.status(400).json({ error: "You cannot add yourself as a friend" });
    }

    try {
        const user = await addFriend(req.user.id, friendId);

        if (user === undefined) {
            return res.status(404).json({
                error: "Not found"
            });
        }

        return res.status(200).json(user);
    }
    catch (error) {
        console.error("Get add friend profile error:", error);

        return res.status(500).json({
            error: "Internal Server Error"
        });
    }
}

async function removeFriendById(req, res) {
    const friendId = req.params.id;
    if (!isUuid(friendId)) {
        return res.status(400).json({ error: "Invalid user id" });
    }
    if (friendId === req.user.id) {
        return res.status(400).json({ error: "You cannot remove yourself as a friend" });
    }

    try {
        const user = await removeFriend(req.user.id, friendId);

        if (user === undefined) {
            return res.status(404).json({
                error: "Not found"
            });
        }

        return res.status(200).json(user);
    }
    catch (error) {
        console.error("Get remove friend profile error:", error);

        return res.status(500).json({
            error: "Internal Server Error"
        });
    }
}

async function getAllUsers(req, res) {
    const page = req.query.page === undefined ? 1 : Number(req.query.page);
    const limit = req.query.limit === undefined ? 50 : Number(req.query.limit);
    if (!Number.isSafeInteger(page) || page < 1 || !Number.isSafeInteger(limit) || limit < 1 || limit > 50) {
        return res.status(400).json({ error: "Invalid page or limit" });
    }
    try {
        const users = await getAllUsersService({ page, limit });

        if (!users) {
            return res.status(404).json({
                error: "Not found"
            });
        }

        return res.status(200).json(users);
    }
    catch (error) {
        console.error("Get all users error:", error);

        return res.status(500).json({
            error: "Internal Server Error"
        });
    }
}

async function changeTypeById(req, res) {
    const userId = req.user.id;
    if (!isUuid(userId)) {
        return res.status(400).json({
            error: "Invalid user id"
        });
    }
    
    const { type } = req.body || {};
    if (!type || (type !== "STUDENT" && type !== "TEACHER")) {
        return res.status(400).json({
            error: "Invalid type"
        });
    }
    try {
        const result = await changeType(userId, type);
        if (!result) {
            return res.status(404).json({
                error: "Not found"
            });
        }

        return res.status(200).json({ ...result, message: "Type updated successfully" });
    }
    catch (error) {
        console.error("Get change type profile error:", error);

        return res.status(500).json({
            error: "Internal Server Error"
        });
    }
}


async function updatePassword(req, res) {
    const userId = req.user.id;
    if (!isUuid(userId)) {
        return res.status(400).json({
            error: "Invalid user id"
        });
    }

    const parsed = passwordUpdateSchema.safeParse(req.body);
    if (!parsed.success) {
        return res.status(400).json({ error: "Provide a valid old password and a new password of 8 to 72 bytes" });
    }

    try {
        const result = await updateUserPassword(userId, parsed.data.oldPassword, parsed.data.newPassword);

        if (!result) {
            return res.status(400).json({
                error: "Old password is incorrect"
            });
        }

        return res.status(200).json({ message: "Password updated successfully" });
    }
    catch (error) {
        console.error("Update password error:", error);

        return res.status(500).json({
            error: "Internal Server Error"
        });
    }
}

async function uploadAvatarController(req, res, next)
{
    try {
        const userId = req.user.id;
        const uploadFile = req.file;

        const updatedFile = await uploadUserAvatar(userId, uploadFile);

        if (!updatedFile)
            return res.status(404).json({
                error: "User not found"
            });

        return res.status(200).json(updatedFile);

    } catch (error) {
        return next(error);
    }
}

const path = require("path");
const {avatarPath} = require("../middlewares/uploadAvatar.middleware");

async function getAvatarController(req, res, next)
{
    const fileName = req.params.filename;

    const filenamePattern = /^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}\.(png|jpg|jpeg)$/i;
const test = filenamePattern.test(fileName);

    if (!test)
    {
        return res.status(400).json({
            error: "Invalid file format"
        });
    }
    const filePath = path.join(avatarPath, fileName);
    res.setHeader("X-Content-Type-Options", "nosniff");
    return res.sendFile(filePath, (error) => {
        if (error)
        {
            if (!res.headersSent && error.status === 404)
                return res.status(404).json({
                    error: "Avatar not found"
                });

            return next(error);
        }
    });
}

module.exports = {getProfileById, getFriendById, addFriendById, removeFriendById, getAllUsers, changeTypeById, deleteAccountById, editProfileById, updatePassword, heartbeatById, uploadAvatarController, getAvatarController};
