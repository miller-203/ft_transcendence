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
usersRouter.delete("/profile/:id", requireAuth, deleteAccountById);
usersRouter.get("/friends", requireAuth, getFriendById);
usersRouter.patch("/edit/:id", requireAuth, editProfileById);
usersRouter.post("/add/:id", requireAuth, addFriendById);
usersRouter.delete("/remove/:id", requireAuth, removeFriendById);
usersRouter.get("/all", requireAuth, getAllUsers);
usersRouter.patch("/role/:id", requireAuth, changeRoleById);



module.exports = usersRouter;