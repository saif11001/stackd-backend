import prisma from "../../config/prisma.js";
import { AppError } from "../../middlewares/error.middleware.js";

export const getDeliveryZonesService = async () => {
    const deliveryZones = await prisma.deliveryZone.findMany({
        where: { isActive: true },
        orderBy: { name: "asc" }
    });

    return deliveryZones;
};

export const getDeliveryZoneByIdService = async (id) => {
    const deliveryZone = await prisma.deliveryZone.findUnique({
        where: { id, isActive: true }
    });

    if (!deliveryZone) {
        throw new AppError("Delivery zone not found", 404);
    }

    return deliveryZone;
};