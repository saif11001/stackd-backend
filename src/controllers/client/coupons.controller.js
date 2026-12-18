import { validateCouponService } from "../../services/client/coupons.service.js";

export const validateCoupon = async (req, res) => {
    const result = await validateCouponService(req.body ?? {});
    res.status(200).json({ success: true, ...result });
};