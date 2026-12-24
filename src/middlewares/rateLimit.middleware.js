import { rateLimit } from "express-rate-limit";
import { AppError } from "./error.middleware.js";

const create = ({ minutes, limit, message, skipSuccessfulRequests = false }) =>
    rateLimit({
        windowMs: minutes * 60 * 1000,
        limit,
        standardHeaders: true,
        legacyHeaders: false,
        skipSuccessfulRequests,
        handler: (req, res, next) => next(new AppError(message, 429)),
    });

// حد عام على كل الـ API
export const globalLimiter = create({
    minutes: 15,
    limit: 300,
    message: "Too many requests, please try again later",
});

// تسجيل دخول الأدمن: الطلبات الناجحة مش بتتعد
export const loginLimiter = create({
    minutes: 15,
    limit: 10,
    skipSuccessfulRequests: true,
    message: "Too many login attempts, please try again in 15 minutes",
});

// إنشاء طلب أو حجز أو تقييم
export const createLimiter = create({
    minutes: 60,
    limit: 15,
    message: "Too many submissions, please try again later",
});

// تتبع الطلب/الحجز، ومنع تخمين الكود مع الرقم
export const trackLimiter = create({
    minutes: 15,
    limit: 30,
    message: "Too many attempts, please try again later",
});