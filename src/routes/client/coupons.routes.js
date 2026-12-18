import express from "express";
import { validateCoupon } from "../../controllers/client/coupons.controller.js";

const router = express.Router();

router.post('/validate', validateCoupon);



export default router;