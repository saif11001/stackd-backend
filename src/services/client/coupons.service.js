import prisma from "../../config/prisma.js";
import { AppError } from "../../middlewares/error.middleware.js";

export const validateCouponService = async ({ code, subtotal, phone }) => {
    const coupon = await prisma.coupon.findUnique({
        where: { code }
    });

    if (!coupon || !coupon.isActive) {
        throw new AppError("Invalid coupon", 404);
    }

    const now = new Date();

    if (coupon.startsAt && coupon.startsAt > now) {
        throw new AppError("Coupon is not active yet", 400);
    }

    if (coupon.expiresAt && coupon.expiresAt < now) {
        throw new AppError("Coupon has expired", 400);
    }

    if (coupon.maxUses !== null && coupon.usedCount >= coupon.maxUses) {
        throw new AppError("Coupon usage limit reached", 400);
    }

    if (coupon.minSubtotal !== null && subtotal < Number(coupon.minSubtotal)) {
        throw new AppError(`Minimum order for this coupon is ${coupon.minSubtotal}`, 400);
    }

    const usedBefore = await prisma.order.findFirst({
        where: { phone, couponId: coupon.id, status: { not: "CANCELLED" } },
        select: { id: true },
    })

    if (usedBefore) {
        throw new AppError("You have already used this coupon", 400);
    }

    const raw = coupon.type === "PERCENT" ? (subtotal * Number(coupon.value)) / 100 : Number(coupon.value);
    const discount = Math.round(Math.min(raw, subtotal) * 100) / 100;

    return {
        coupon: { id: coupon.id, code: coupon.code, type: coupon.type, value: coupon.value },
        discount,
    };
}