const { getUserProfile, getUserFriend, addFriend, removeFriend, getAllUsersService, changeType, deleteAccount, editProfile, updateUserPassword } = require("../services/users.service");
const { z } = require("zod");

const uuidSchema = z.string().uuid();

function isUuid(value) {
    return uuidSchema.safeParse(value).success;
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

    try {
        const updatedUser = await editProfile(userId, req.body);

        if (!updatedUser) {
            return res.status(404).json({
                error: "Not found"
            });
        }

        return res.status(200).json(updatedUser);
    }
    catch (error) {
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
        await deleteAccount(userId);

        return res.status(200).json({ message: "Account deleted successfully" });
    }
    catch (error) {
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
    try {
        const users = await getAllUsersService({ page: req.query.page, limit: req.query.limit });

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
    
    const { type } = req.body;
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

        return res.status(200).json({ message: "Type updated successfully" });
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

    const { oldPassword, newPassword } = req.body;

    if (!oldPassword || !newPassword) {
        return res.status(400).json({
            error: "Old password and new password are required"
        });
    }

    try {
        const result = await updateUserPassword(userId, oldPassword, newPassword);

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

module.exports = {getProfileById, getFriendById, addFriendById, removeFriendById, getAllUsers, changeTypeById, deleteAccountById, editProfileById, updatePassword};
