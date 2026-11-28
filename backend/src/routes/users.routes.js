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

usersRouter.get("/profile/:id", requireAuth, getProfileById);
usersRouter.patch("/profile", requireAuth, editProfileById);
usersRouter.delete("/profile", requireAuth, deleteAccountById);
usersRouter.get("/friends", requireAuth, getFriendById);
usersRouter.post("/friends/:id", requireAuth, addFriendById);
usersRouter.delete("/friends/:id", requireAuth, removeFriendById);
usersRouter.get("/all", requireAuth, getAllUsers);
usersRouter.patch("/role/:id", requireAuth, changeRoleById);



module.exports = usersRouter;