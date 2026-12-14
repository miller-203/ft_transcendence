const { getUserProfile, getUserFriend, addFriend, removeFriend, getAllUsersService, changeRole, deleteAccount, editProfile, createReportById, updateUserPassword } = require("../services/users.service");

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

async function getProfileById(req, res) {
    if (!req.user) {
        return res.status(401).json({
            error: "Unauthorized"
        });
    }

    try {
        const user = await getUserProfile(req.params.id);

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

async function getFriendById(req, res) {
    const userId = req.user?.id;
    if (typeof userId !== "string" || !UUID_RE.test(userId))
    {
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
    const friendId = parseInt(req.params.id, 10);
    if (isNaN(friendId) || friendId <= 0) {
        return res.status(400).json({
            error: "Invalid user id"
        });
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
    const friendId = parseInt(req.params.id, 10);
    if (isNaN(friendId) || friendId <= 0) {
        return res.status(400).json({
            error: "Invalid user id"
        });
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

async function changeRoleById(req, res) {
    const userId = parseInt(req.params.id, 10);
    if (isNaN(userId) || userId <= 0) {
        return res.status(400).json({
            error: "Invalid user id"
        });
    }
    
    const { role } = req.body;
    if (!role || (role !== "user" && role !== "admin")) {
        return res.status(400).json({
            error: "Invalid role"
        });
    }

    if (role === "ADMIN") {
        return res.status(403).json({
            error: "cannot change role to ADMIN"
        });
    }

    if (req.user.id !== userId) {
        return res.status(400).json({
            error: "You cannot change your own role"
        });
    }

    try {
        await changeRole(userId, role);

        return res.status(200).json({ message: "Role updated successfully" });
    }
    catch (error) {
        console.error("Get change role profile error:", error);

        return res.status(500).json({
            error: "Internal Server Error"
        });
    }
}

async function deleteAccountById(req, res) {
    const userId = parseInt(req.params.id, 10);
    if (isNaN(userId) || userId <= 0) {
        return res.status(400).json({
            error: "Invalid user id"
        });
    }
    const requestingUserId = req.user.id;
    if (requestingUserId !== userId) {
        return res.status(403).json({
            error: "Forbidden"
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

async function editProfileById(req, res) {
    const userId = parseInt(req.params.id, 10);
    if (isNaN(userId) || userId <= 0) {
        return res.status(400).json({
            error: "Invalid user id"
        });
    }
    const requestingUserId = req.user.id;
    if (requestingUserId !== userId) {
        return res.status(403).json({
            error: "Forbidden"
        });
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

async function createReport(req, res) {
    const reportedUserId = parseInt(req.params.id, 10);
    const requestingUserId = req.user.id;
    const { reason, details } = req.body;

    if (isNaN(reportedUserId) || reportedUserId <= 0) {
        return res.status(400).json({
            error: "Invalid user id"
        });
    }

    if (!reason) {
        return res.status(400).json({
            error: "Reason is required"
        });
    }

    try {
        await createReportById(reportedUserId, requestingUserId, reason, details);

        return res.status(200).json({ message: "Report created successfully" });
    }
    catch (error) {
        console.error("Create report error:", error);

        return res.status(500).json({
            error: "Internal Server Error"
        });
    }
}

async function updatePassword(req, res) {
    const userId = req.user.id;
    const userIdParam = parseInt(req.params.id, 10);
    if (isNaN(userIdParam) || userIdParam <= 0) {
        return res.status(400).json({
            error: "Invalid user id"
        });
    }

    if (userId !== userIdParam) {
        return res.status(403).json({
            error: "Forbidden"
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

module.exports = {getProfileById, getFriendById, addFriendById, removeFriendById, getAllUsers, changeRoleById, deleteAccountById, editProfileById, createReport, updatePassword};