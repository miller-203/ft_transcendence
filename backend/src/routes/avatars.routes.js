const express = require("express");
const avatarRouter = express.Router();

const { getAvatarController } = require("../controllers/users.controller");

avatarRouter.get("/:filename", getAvatarController);

module.exports = avatarRouter;