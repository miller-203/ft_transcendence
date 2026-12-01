const express = require("express");
const { requireAuth } = require("../middlewares/requireAuth");
const { createKey, getKeys, deleteKey } = 
require("../controllers/apiKeys.controller");

const apiKeysRouter = express.Router();

apiKeysRouter.use(requireAuth);
apiKeysRouter.post("/", createKey);
apiKeysRouter.get("/", getKeys);
apiKeysRouter.delete("/:id", deleteKey);

module.exports = apiKeysRouter;