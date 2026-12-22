import prisma from "../../config/prisma.js";
import { AppError } from "../../middlewares/error.middleware.js";

const sideItemInclude = {
    comboComponents: {
        include: { component: { select: { id: true, name: true, type: true, size: true } } },
    },
};

export const getSideItemsService = async () => {
    const sideItems = await prisma.sideItem.findMany({
        include: sideItemInclude,
        orderBy: [{ type: "asc" }, { name: "asc" }],
    });
    return sideItems;
};

export const getSideItemByIdService = async (id) => {
    const sideItem = await prisma.sideItem.findUnique({
        where: { id },
        include: sideItemInclude,
    });

    if (!sideItem) {
        throw new AppError("Side item not found", 404);
    }
    return sideItem;
};

export const createSideItemService = async ({ name, type, size, price, cost, stock, lowStockAlert, components }) => {
    const sideItem = await prisma.sideItem.create({
        data: {
            name, type, size, price, cost, stock, lowStockAlert,
            comboComponents: components && {
                create: components.map(({ componentId, quantity }) => ({ componentId, quantity })),
            },
        },
        include: sideItemInclude,
    });
    return sideItem;
};

export const updateSideItemService = async (id, { name, type, size, price, cost, stock, lowStockAlert, isActive, components }) => {
    await getSideItemByIdService(id);

    const sideItem = await prisma.sideItem.update({
        where: { id },
        data: {
            name, type, size, price, cost, stock, lowStockAlert, isActive,
            comboComponents: components && {
                deleteMany: {},
                create: components.map(({ componentId, quantity }) => ({ componentId, quantity })),
            },
        },
        include: sideItemInclude,
    });
    return sideItem;
};