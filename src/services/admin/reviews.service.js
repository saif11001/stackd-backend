import prisma from "../../config/prisma.js";
import { AppError } from "../../middlewares/error.middleware.js";

const reviewInclude = {
    order: { select: { id: true, code: true, customerName: true, phone: true } },
    reservation: { select: { id: true, code: true, customerName: true, phone: true } },
    items: { select: { rating: true, product: { select: { id: true, title: true } } } },
};

export const getReviewsService = async (isVisible) => {
    const reviews = await prisma.review.findMany({
        where: isVisible === undefined ? {} : { isVisible: isVisible === "true" },
        include: reviewInclude,
        orderBy: { createdAt: "desc" },
    });
    return reviews;
};

export const getReviewByIdService = async (id) => {
    const review = await prisma.review.findUnique({
        where: { id },
        include: reviewInclude,
    });

    if (!review) {
        throw new AppError("Review not found", 404);
    }

    return review;
};

export const updateReviewService = async (id, { isVisible }) => {
    await getReviewByIdService(id);

    const review = await prisma.review.update({
        where: { id },
        data: { isVisible },
        include: reviewInclude,
    });
    return review;
};