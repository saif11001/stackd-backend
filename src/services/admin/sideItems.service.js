import prisma from "../../config/prisma.js";
import { AppError } from "../../middlewares/error.middleware.js";

export const getSideItemsService = async () => {
    const sideItems = await prisma.sideItem.findMany({
        orderBy: [{ type: "asc" }, { name: "asc" }],
    });
    return sideItems;
};

export const getSideItemByIdService = async (id) => {
    const sideItem = await prisma.sideItem.findUnique({
        where: { id },
    });

    if (!sideItem) {
        throw new AppError("Side item not found", 404);
    }
    return sideItem;
};

export const createSideItemService = async ({ name, type, size, price }) => {
    const sideItem = await prisma.sideItem.create({
        data: { name, type, size, price },
    });
    return sideItem;
};

export const updateSideItemService = async (id, { name, type, size, price, isActive }) => {
    await getSideItemByIdService(id);

    const sideItem = await prisma.sideItem.update({
        where: { id },
        data: { name, type, size, price, isActive },
    });
    return sideItem;
};