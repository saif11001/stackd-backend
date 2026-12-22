import prisma from "../../config/prisma.js";
import { AppError } from "../../middlewares/error.middleware.js";

const sideItemInclude = {
    comboComponents: {
        select: {
            quantity: true,
            component: { select: { id: true, name: true, type: true, size: true } },
        },
    },
};

export const getSideItemsService = async () => {
    const sideItems = await prisma.sideItem.findMany({
        where: { isActive: true },
        omit: { cost: true, stock: true, lowStockAlert: true },
        include: sideItemInclude,
        orderBy: [{ type: "asc" }, { name: "asc" }],
    });
    return sideItems;
};

export const getSideItemByIdService = async (id) => {
    const sideItem = await prisma.sideItem.findUnique({
        where: { id, isActive: true },
        omit: { cost: true, stock: true, lowStockAlert: true },
        include: sideItemInclude,
    });

    if (!sideItem) {
        throw new AppError("Side item not found", 404);
    }
    return sideItem;
};