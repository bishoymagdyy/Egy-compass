const express = require('express');
const validate = require('../../middlewares/validate');
const { authenticate } = require('../../middlewares/authenticate');
const authValidator = require('./auth.validator');
const authController = require('./auth.controller');

const router = express.Router();

// Public routes
router.post('/register', validate(authValidator.registerSchema), authController.register);
router.post('/login', validate(authValidator.loginSchema), authController.login);
router.post('/refresh', authController.refresh); // Token is read from httpOnly cookie
router.post('/verify-email', validate(authValidator.verifyEmailSchema), authController.verifyEmail);
router.post('/forgot-password', validate(authValidator.forgotPasswordSchema), authController.forgotPassword);
router.post('/reset-password', validate(authValidator.resetPasswordSchema), authController.resetPassword);

// Protected routes
router.get('/me', authenticate, authController.getMe);
router.post('/logout', authenticate, authController.logout);
router.patch('/me/language', authenticate, validate(authValidator.updateLanguageSchema), authController.updateLanguage);
router.patch('/me/avatar', authenticate, authController.updateAvatar);

module.exports = router;
