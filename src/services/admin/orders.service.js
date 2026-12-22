import prisma from "../../config/prisma.js";
import { AppError } from "../../middlewares/error.middleware.js";

const statuses = ["PENDING", "CONFIRMED", "PREPARING", "OUT_FOR_DELIVERY", "DELIVERED", "CANCELLED"];

const nextStatuses = {
    PENDING: ["CONFIRMED", "CANCELLED"],
    CONFIRMED: ["PREPARING", "CANCELLED"],
    PREPARING: ["OUT_FOR_DELIVERY", "CANCELLED"],
    OUT_FOR_DELIVERY: ["DELIVERED"],
    DELIVERED: [],
    CANCELLED: [],
};

const orderInclude = {
    zone: { select: { name: true } },
    coupon: { select: { code: true } },
    orderItems: {
        include: {
            productSize: { select: { size: true, product: { select: { title: true } } } },
            orderItemIngredients: { include: { ingredient: { select: { name: true, type: true } } } },
        },
    },
    orderSideItems: { include: { sideItem: { select: { name: true, type: true, size: true } } } },
    orderOffers: true,
    orderStatusLogs: {
        orderBy: { createdAt: "asc" },
        include: { changedBy: { select: { id: true, name: true } } },
    },
};

export const getOrdersService = async (status) => {
    if (status && !statuses.includes(status)) {
        throw new AppError("Invalid status", 400);
    }

    const orders = await prisma.order.findMany({
        where: status ? { status } : {},
        include: orderInclude,
        orderBy: { createdAt: "desc" },
    });
    return orders;
};

export const getOrderByIdService = async (id) => {
    const order = await prisma.order.findUnique({
        where: { id },
        include: orderInclude,
    });

    if (!order) {
        throw new AppError("Order not found", 404);
    }

    return order;
};

export const updateOrderStatusService = async (id, { status, note }, adminId) => {
    if (!statuses.includes(status)) {
        throw new AppError("Invalid status", 400);
    }

    await prisma.$transaction(async (tx) => {
        const order = await tx.order.findUnique({
            where: { id },
            include: { orderOffers: true },
        });

        if (!order) {
            throw new AppError("Order not found", 404);
        }

        if (!nextStatuses[order.status].includes(status)) {
            throw new AppError(`Cannot change order from ${order.status} to ${status}`, 400);
        }

        const changed = await tx.order.updateMany({
            where: { id, status: order.status },
            data: { status },
        });

        if (changed.count === 0) {
            throw new AppError("Order status was changed by someone else, try again", 409);
        }

        if (status === "CANCELLED") {
            const logs = await tx.stockLog.findMany({
                where: { orderId: id, reason: "ORDER" },
            });

            for (const log of logs) {
                const amount = -log.change;

                if (log.ingredientId) {
                    await tx.ingredient.update({
                        where: { id: log.ingredientId },
                        data: { stock: { increment: amount } },
                    });
                }

                if (log.sideItemId) {
                    await tx.sideItem.update({
                        where: { id: log.sideItemId },
                        data: { stock: { increment: amount } },
                    });
                }

                await tx.stockLog.create({
                    data: {
                        ingredientId: log.ingredientId,
                        sideItemId: log.sideItemId,
                        change: amount,
                        reason: "ORDER_CANCELLED",
                        orderId: id,
                        adminId,
                    },
                });
            }

            const offerTotals = {};
            for (const orderOffer of order.orderOffers) {
                offerTotals[orderOffer.offerId] = (offerTotals[orderOffer.offerId] ?? 0) + orderOffer.quantity;
            }

            for (const [offerId, quantity] of Object.entries(offerTotals)) {
                await tx.offer.update({
                    where: { id: offerId },
                    data: { usedCount: { decrement: quantity } },
                });
            }

            if (order.couponId) {
                await tx.coupon.update({
                    where: { id: order.couponId },
                    data: { usedCount: { decrement: 1 } },
                });
            }
        }

        await tx.orderStatusLog.create({
            data: { orderId: id, status, note, changedById: adminId },
        });
    }, { timeout: 15000 });

    return getOrderByIdService(id);
};