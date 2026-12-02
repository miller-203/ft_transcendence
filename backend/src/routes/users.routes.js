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
    editProfileById,
    createReport,
    updatePassword
} = require("../controllers/users.controller");

const {requireAuth} = require("../middlewares/requireAuth");

usersRouter.get("/profile/:id", requireAuth, getProfileById);
usersRouter.patch("/profile/:id", requireAuth, editProfileById);
usersRouter.delete("/profile/:id", requireAuth, deleteAccountById);
usersRouter.get("/friends", requireAuth, getFriendById);
usersRouter.post("/friends/:id", requireAuth, addFriendById);
usersRouter.delete("/friends/:id", requireAuth, removeFriendById);
usersRouter.get("/all", requireAuth, getAllUsers);
usersRouter.patch("/role/:id", requireAuth, changeRoleById);
usersRouter.post("/report/:id", requireAuth, createReport);
usersRouter.patch("/password/:id", requireAuth, updatePassword);


module.exports = { usersRouter };