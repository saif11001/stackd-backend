import express from "express";
import { validateCoupon } from "../../controllers/client/coupons.controller.js";
import { trackLimiter } from "../../middlewares/rateLimit.middleware.js";

const router = express.Router();

router.post('/validate', trackLimiter, validateCouponValidator, validateCoupon);

export default router;