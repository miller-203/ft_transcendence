const express = require("express");
const usersRouter = express.Router();

const {
    getUserById,
    getFriendById,
    addFriendById,
    removeFriendById,
    getAllUsers,
} = require("../controllers/users.controller");

const {requireAuth} = require("../middlewares/requireAuth");

usersRouter.get("/profile/:id", requireAuth, getUserById);
usersRouter.get("/user/friends", requireAuth, getFriendById);
usersRouter.get("/users", requireAuth, getAllUsers);
usersRouter.post("/user/:id", requireAuth, addFriendById);
usersRouter.delete("/user/:id", requireAuth, removeFriendById);


module.exports = usersRouter;