import express from "express";
import { getCoupons, getCouponById, createCoupon, updateCoupon } from "../../controllers/admin/coupons.controller.js";
import { idValidator } from "../../validation/common.js";
import { createCouponValidator, updateCouponValidator } from "../../validation/coupons.validator.js";

const router = express.Router();

router.get('/', getCoupons);

router.get('/:id', idValidator, getCouponById);

router.post('/', createCouponValidator, createCoupon);

router.patch('/:id', updateCouponValidator, updateCoupon);

export default router;