import prisma from "../../config/prisma.js";
import { AppError } from "../../middlewares/error.middleware.js";

export const getReviewsService = async () => {
    const reviews = await prisma.review.findMany({
        where: { isVisible: true },
        select: {
            id: true,
            rating: true,
            comment: true,
            createdAt: true,
            order: { select: { customerName: true } },
            reservation: { select: { customerName: true } },
            items: { select: { rating: true, product: { select: { id: true, title: true } } } },
        },
        orderBy: { createdAt: "desc" },
        take: 100,
    });
    return reviews;
};

export const createReviewService = async ({ code, phone, rating, comment }) => {
    const order = await prisma.order.findFirst({
        where: { code, phone },
        select: {
            id: true,
            status: true,
            review: { select: { id: true } },
            orderItems: { select: { productSize: { select: { productId: true } } } },
            orderOffers: {
                select: {
                    offerItem: { select: { productSize: { select: { productId: true } } } },
                    offer: {
                        select: {
                            type: true,
                            items: { select: { productSize: { select: { productId: true } } } },
                            gifts: { select: { productSize: { select: { productId: true } } } },
                        },
                    },
                },
            },
        },
    });

    if (!order) {
        throw new AppError("Order not found", 404);
    }

    if (order.status !== "DELIVERED") {
        throw new AppError("You can review an order after it is delivered", 400);
    }

    if (order.review) {
        throw new AppError("This order has already been reviewed", 409);
    }

    const productIds = new Set();

    for (const item of order.orderItems) {
        if (item.productSize) {
            productIds.add(item.productSize.productId);
        }
    }

    for (const orderOffer of order.orderOffers) {
        const lines =
            orderOffer.offer.type === "TIMED"
                ? [orderOffer.offerItem]
                : [...orderOffer.offer.items, ...orderOffer.offer.gifts];

        for (const line of lines) {
            if (line && line.productSize) {
                productIds.add(line.productSize.productId);
            }
        }
    }

    const review = await prisma.review.create({
        data: {
            rating,
            comment,
            orderId: order.id,
            items: {
                create: [...productIds].map((productId) => ({ productId, rating })),
            },
        },
        select: {
            id: true,
            rating: true,
            comment: true,
            createdAt: true,
            items: { select: { rating: true, product: { select: { id: true, title: true } } } },
        },
    });

    return review;
};