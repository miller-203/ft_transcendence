const express = require("express");
const usersRouter = express.Router();

const {
    getProfileById,
    getFriendById,
    addFriendById,
    removeFriendById,
    getAllUsers,
    changeRoleById,
    deleteAccountById,
    editProfileById
} = require("../controllers/users.controller");

const {requireAuth} = require("../middlewares/requireAuth");

usersRouter.get("/user/profile/:id", requireAuth, getProfileById);
usersRouter.patch("/user/profile/:id", requireAuth, editProfileById);
usersRouter.get("/user/friends", requireAuth, getFriendById);
usersRouter.post("/user/friends/:id", requireAuth, addFriendById);
usersRouter.delete("/user/friends/:id", requireAuth, removeFriendById);
usersRouter.get("/user", requireAuth, getAllUsers);
usersRouter.patch("/user/:id", requireAuth, changeRoleById);
usersRouter.delete("/user/:id", requireAuth, deleteAccountById);



module.exports = usersRouter;