const express = require("express");
const usersRouter = express.Router();

const {
    getUserById,
    getFriendById,
    addFriendById,
    removeFriendById,
} = require("../controllers/auth.controller")

const {requireAuth} = require("../middlewares/requireAuth");

usersRouter.get("/profile/:id", requireAuth, getUserById);
usersRouter.get("/user/friends", requireAuth, getFriendById);
usersRouter.post("/user/:id", requireAuth, addFriendById);
usersRouter.delete("/user/:id", requireAuth, removeFriendById);


module.exports = usersRouter;