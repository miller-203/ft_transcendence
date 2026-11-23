const { registerUser, loginUser, getUserProfile, getUserFriend, addFriend, removeFriend} = require("../services/auth.service");
const { signToken } = require("../lib/jwt");

async function register(req, res, next) {
    try {
        const user = await registerUser(req.body);
        return res.status(201).json({ user, token: signToken(user.id) });
    }
    catch (error) {
        if (error.code === "P2002") {
            return res.status(409).json({
                error: "Username or email already exists"
            });
        }
        return next(error);
    }
}

async function login(req, res, next)
{
    const { identifier, password } = req.body ?? {};

    try{
        const user = await loginUser(identifier, password);

        if (user === undefined)
            return res.status(401).json({
                error: "Unauthorized"
            });
        if (user.status === "BANNED")
            return res.status(403).json({
                error: "Forbidden"
            });
        return res.status(200).json({ user, token: signToken(user.id) });
    }
    catch (error){
        return next(error);
    }

}

async function getUserById(req, res) {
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
    const userId = Number(req.user?.id);
    if (!Number.isInteger(userId) || userId <= 0) {
        return res.status(400).json({
            error: "Invalid user id"
        });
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

module.exports = { register, login, getUserById, getFriendById, addFriendById, removeFriendById };
