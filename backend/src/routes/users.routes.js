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
    uploadAvatarController
} = require("../controllers/users.controller");

const {requireAuth} = require("../middlewares/requireAuth");
const { requireTrustedOrigin } = require("../lib/authCookie");
const { upload, validateFileContent } = require("../middlewares/uploadAvatar.middleware");

usersRouter.use(requireTrustedOrigin,requireAuth);
usersRouter.patch("/me/avatar", upload.single("avatar"), validateFileContent , uploadAvatarController);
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
