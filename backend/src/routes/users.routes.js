const express = require("express");
const usersRouter = express.Router();

const {
    getUserById,
    getFriendById,
    addFriendById,
    removeFriendById,
    getAllUsers,
    changeRoleById,
    deleteAccountById
} = require("../controllers/users.controller");

const {requireAuth} = require("../middlewares/requireAuth");

usersRouter.get("/profile/:id", requireAuth, getUserById);
usersRouter.get("/users/friends", requireAuth, getFriendById);
usersRouter.post("/users/friends/:id", requireAuth, addFriendById);
usersRouter.delete("/users/friends/:id", requireAuth, removeFriendById);
usersRouter.get("/users", requireAuth, getAllUsers);
usersRouter.patch("/users/:id", requireAuth, changeRoleById);
usersRouter.delete("/users/:id", requireAuth, deleteAccountById);


module.exports = usersRouter;