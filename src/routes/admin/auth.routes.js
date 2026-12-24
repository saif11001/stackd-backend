import express from "express";
import { login, logout, getMe } from "../../controllers/admin/auth.controller.js";
import { protect } from "../../middlewares/auth.middleware.js";
import { loginLimiter } from "../../middlewares/rateLimit.middleware.js";
import { loginValidator } from "../../validation/auth.validator.js";

const router = express.Router();

router.post('/login', loginLimiter, loginValidator, login);

router.post('/logout', logout);

router.get('/me', protect, getMe);

export default router;