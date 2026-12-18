import prisma from "../../config/prisma.js";
import { AppError } from "../../middlewares/error.middleware.js";

export const getCouponsService = async () => {
    const coupons = await prisma.coupon.findMany({
        orderBy: { code: "asc" }
    });
    return coupons;
};

export const getCouponByIdService = async (id) => {
    const coupon = await prisma.coupon.findUnique({
        where: { id }
    });

    if (!coupon) {
        throw new AppError("Coupon not found", 404);
    }

    return coupon;
};

export const createCouponService = async ({ code, type, value, minSubtotal, maxUses, startsAt, expiresAt }) => {
    const coupon = await prisma.coupon.create({
        data: { code, type, value, minSubtotal, maxUses, startsAt, expiresAt }
    });
    return coupon;
};

export const updateCouponService = async (id, { code, type, value, minSubtotal, maxUses, startsAt, expiresAt, isActive }) => {
    await getCouponByIdService(id);

    const coupon = await prisma.coupon.update({
        where: { id },
        data: { code, type, value, minSubtotal, maxUses, startsAt, expiresAt, isActive }
    });
    return coupon;
};