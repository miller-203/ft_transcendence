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
const { requireTrustedOrigin } = require("../lib/authCookie");


usersRouter.use(requireTrustedOrigin,requireAuth);
usersRouter.get("/profile/:id", getProfileById);
usersRouter.patch("/profile", editProfileById);
usersRouter.delete("/profile/:id", deleteAccountById);
usersRouter.get("/friends", getFriendById);
usersRouter.post("/friends/:id", addFriendById);
usersRouter.delete("/friends/:id", removeFriendById);
usersRouter.get("/all", getAllUsers);
usersRouter.patch("/role/:id", changeRoleById);
usersRouter.post("/report/:id", createReport);
usersRouter.patch("/password/:id", updatePassword);


module.exports = { usersRouter };