import prisma from "../../config/prisma.js";
import { AppError } from "../../middlewares/error.middleware.js";

export const getSideItemsService = async () => {
    const sideItems = await prisma.sideItem.findMany({
        where: { isActive: true },
        orderBy: [{ type: "asc" }, { name: "asc" }],
    });
    return sideItems;
};

export const getSideItemByIdService = async (id) => {
    const sideItem = await prisma.sideItem.findUnique({
        where: { id, isActive: true },
    });

    if (!sideItem) {
        throw new AppError("Side item not found", 404);
    }
    return sideItem;
};