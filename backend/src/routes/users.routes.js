const express = require("express");
const usersRouter = express.Router();

const {
    getUserById,
    getFriendById,
} = require("../controllers/auth.controller")

const {requireAuth} = require("../middlewares/requireAuth");

usersRouter.get("/user/:id", requireAuth, getUserById);
usersRouter.get("/user/friend/:id", requireAuth, getFriendById);

module.exports = usersRouter;