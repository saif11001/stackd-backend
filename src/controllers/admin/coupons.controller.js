import { getCouponsService, getCouponByIdService, createCouponService, updateCouponService } from "../../services/admin/coupons.service.js";

export const getCoupons = async (req, res) => {
    const coupons = await getCouponsService();
    res.status(200).json({ success: true, coupons });
};

export const getCouponById = async (req, res) => {
    const couponId = req.params.id;
    const coupon = await getCouponByIdService(couponId);
    res.status(200).json({ success: true, coupon });
};

export const createCoupon = async (req, res) => {
    const coupon = await createCouponService(req.body ?? {});
    res.status(201).json({ success: true, coupon });
};

export const updateCoupon = async (req, res) => {
    const couponId = req.params.id;
    const coupon = await updateCouponService(couponId, req.body ?? {});
    res.status(200).json({ success: true, coupon });
};