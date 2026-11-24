const express = require("express");
const usersRouter = express.Router();

const {
    getUserById,
    getFriendById,
    addFriendById,
    removeFriendById,
    getAllUsers,
    changeRoleById,
} = require("../controllers/users.controller");

const {requireAuth} = require("../middlewares/requireAuth");

usersRouter.get("/profile/:id", requireAuth, getUserById);
usersRouter.get("/users/friends", requireAuth, getFriendById);
usersRouter.get("/users", requireAuth, getAllUsers);
usersRouter.post("/users/:id", requireAuth, addFriendById);
usersRouter.delete("/users/:id", requireAuth, removeFriendById);
usersRouter.patch("/users/:id", requireAuth, changeRoleById);


module.exports = usersRouter;