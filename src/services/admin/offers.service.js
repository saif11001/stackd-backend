import { Prisma } from "@prisma/client";
import prisma from "../../config/prisma.js";
import { AppError } from "../../middlewares/error.middleware.js";

const offerInclude = {
    items: {
        include: {
            productSize: { include: { product: { select: { id: true, title: true, imageUrl: true } } } },
            sideItem: true,
        },
    },
    gifts: {
        include: {
            productSize: { include: { product: { select: { id: true, title: true, imageUrl: true } } } },
            sideItem: true,
        },
    },
};

export const getOffersService = async () => {
    const offers = await prisma.offer.findMany({
        include: offerInclude,
        orderBy: { createdAt: "desc" }
    });
    return offers;
};

export const getOfferByIdService = async (id) => {
    const offer = await prisma.offer.findUnique({
        where: { id },
        include: offerInclude
    });

    if (!offer) {
        throw new AppError("Offer not found", 404);
    }

    return offer;
};

export const createOfferService = async ({ title, description, imageUrl, type, startsAt, expiresAt, startTime, endTime, daysOfWeek, maxUses, maxUsesPerDay, oncePerPhone, allowCoupon, items, gifts }) => {
    const offer = await prisma.offer.create({
        data: {
            title, description, imageUrl, type, startsAt, expiresAt, startTime, endTime, maxUses, maxUsesPerDay, oncePerPhone, allowCoupon,
            daysOfWeek: daysOfWeek ?? Prisma.DbNull,
            items: {
                create: items.map(({ productSizeId, sideItemId, quantity, discountType, discountValue }) => ({
                    productSizeId, sideItemId, quantity, discountType, discountValue,
                })),
            },
            gifts: {
                create: (gifts ?? []).map(({ productSizeId, sideItemId, quantity }) => ({
                    productSizeId, sideItemId, quantity,
                })),
            },
        },
        include: offerInclude,
    });
    return offer;
};

export const updateOfferService = async (id, { title, description, imageUrl, type, isActive, startsAt, expiresAt, startTime, endTime, daysOfWeek, maxUses, maxUsesPerDay, oncePerPhone, allowCoupon, items, gifts }) => {
    await getOfferByIdService(id);

    const offer = await prisma.offer.update({
        where: { id },
        data: {
            title, description, imageUrl, type, isActive, startsAt, expiresAt, startTime, endTime, maxUses, maxUsesPerDay, oncePerPhone, allowCoupon,
            daysOfWeek: daysOfWeek === null ? Prisma.DbNull : daysOfWeek,
            items: items && {
                deleteMany: {},
                create: items.map(({ productSizeId, sideItemId, quantity, discountType, discountValue }) => ({
                    productSizeId, sideItemId, quantity, discountType, discountValue,
                })),
            },
            gifts: gifts && {
                deleteMany: {},
                create: gifts.map(({ productSizeId, sideItemId, quantity }) => ({
                    productSizeId, sideItemId, quantity,
                })),
            },
        },
        include: offerInclude,
    });
    return offer;
};