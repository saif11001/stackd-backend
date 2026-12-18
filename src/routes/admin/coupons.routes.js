import express from "express";
import { createCoupon, getCouponById, getCoupons, updateCoupon } from "../../controllers/admin/coupons.controller.js";

const router = express.Router();

router.get('/', getCoupons);

router.get('/:id', getCouponById);

router.post("/", createCoupon);

router.patch("/:id", updateCoupon);

export default router;