const express = require('express');
const router = express.Router();
const aiController = require('./ai.controller');
const rateLimit = require('express-rate-limit');
const { optionalAuthenticate } = require('../../middlewares/authenticate');

// Extra security: Rate limit the AI endpoint heavily to prevent API Key burning
const aiLimiter = rateLimit({
  windowMs: 1 * 60 * 1000, // 1 minute
  max: 10, // Max 10 messages per minute per IP
  message: 'Traffic is heavy, please try chatting again in a minute.',
});

// Since this is a public tour guide AI, we don't strictly require login,
// but we heavily rate-limit it.
router.post('/chat', aiLimiter, optionalAuthenticate, aiController.chat);

module.exports = router;
