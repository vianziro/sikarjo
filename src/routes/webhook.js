const express = require("express");
const router = express.Router();
const webhookController = require("../controllers/webhookController");
const webhookAuth = require("../middleware/webhookAuth");

router.post("/", webhookAuth, webhookController.handleWebhook);

module.exports = router;