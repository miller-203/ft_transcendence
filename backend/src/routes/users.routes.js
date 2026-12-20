const express = require("express");
const usersRouter = express.Router();

const {
    getProfileById,
    getFriendById,
    addFriendById,
    removeFriendById,
    getAllUsers,
    changeTypeById,
    deleteAccountById,
    editProfileById,
    updatePassword,
    heartbeatById,
} = require("../controllers/users.controller");

const {requireAuth} = require("../middlewares/requireAuth");
const { requireTrustedOrigin } = require("../lib/authCookie");


usersRouter.use(requireTrustedOrigin,requireAuth);
usersRouter.post("/heartbeat", heartbeatById);
usersRouter.get("/profile/:id", getProfileById);
usersRouter.patch("/profile", editProfileById);
usersRouter.delete("/profile", deleteAccountById);
usersRouter.get("/friends", getFriendById);
usersRouter.post("/friends/:id", addFriendById);
usersRouter.delete("/friends/:id", removeFriendById);
usersRouter.get("/all", getAllUsers);
usersRouter.patch("/type", changeTypeById);
usersRouter.patch("/password", updatePassword);


module.exports = { usersRouter };
