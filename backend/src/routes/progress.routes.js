const express = require("express");
const progressRouter = express.Router();

const {requireAuth} = require("../middlewares/requireAuth");
const {requireStudent} = require("../middlewares/requireStudent");
const {getProgress, createProgress, updateProgress} = require("../controllers/progress.controller");


progressRouter.get("/:id/progress", requireAuth, requireStudent, getProgress);
progressRouter.post("/:id/progress", requireAuth, requireStudent, createProgress);
progressRouter.patch("/:id/progress", requireAuth, requireStudent, updateProgress);

module.exports= progressRouter;
