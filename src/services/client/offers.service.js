import prisma from "../../config/prisma.js";
import { AppError } from "../../middlewares/error.middleware.js";

const offerInclude = {
    items: {
        include: {
            productSize: { include: { product: { select: { id: true, title: true, imageUrl: true } } } },
            sideItem: { omit: { cost: true, stock: true, lowStockAlert: true } },
        },
    },
    gifts: {
        include: {
            productSize: { include: { product: { select: { id: true, title: true, imageUrl: true } } } },
            sideItem: { omit: { cost: true, stock: true, lowStockAlert: true } },
        },
    },
};

export const getOffersService = async () => {
    const now = new Date();
    const offers = await prisma.offer.findMany({
        where: {
            isActive: true,
            AND: [
                { OR: [{ startsAt: null }, { startsAt: { lte: now } }] },
                { OR: [{ expiresAt: null }, { expiresAt: { gt: now } }] },
            ],
        },
        include: offerInclude,
        orderBy: { createdAt: "desc" },
    });

    return offers;
};

export const getOfferByIdService = async (id) => {
    const now = new Date();
    const offer = await prisma.offer.findFirst({
        where: {
            id,
            isActive: true,
            AND: [
                { OR: [{ startsAt: null }, { startsAt: { lte: now } }] },
                { OR: [{ expiresAt: null }, { expiresAt: { gt: now } }] },
            ],
        },
        include: offerInclude,
    });

    if (!offer) {
        throw new AppError("Offer not found", 404);
    }

    return offer;
};