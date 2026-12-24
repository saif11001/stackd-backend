import express from "express";
import { createOrder, trackOrder } from "../../controllers/client/orders.controller.js";
import { createLimiter, trackLimiter } from "../../middlewares/rateLimit.middleware.js";

const router = express.Router();

router.post('/', createLimiter, createOrderValidator, createOrder);

router.post('/track', trackLimiter, trackOrderValidator, trackOrder);

export default router;