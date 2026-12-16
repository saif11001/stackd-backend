import prisma from "../../config/prisma.js";
import { AppError } from "../../middlewares/error.middleware.js";

export const getDeliveryZonesService = async () => {
    const deliveryZones = await prisma.deliveryZone.findMany({
        orderBy: { name: "asc" },
    });
    return deliveryZones;
};

export const getDeliveryZoneByIdService = async (id) => {
    const deliveryZone = await prisma.deliveryZone.findUnique({
        where: { id },
    });

    if (!deliveryZone) {
        throw new AppError("Delivery zone not found", 404);
    }
    return deliveryZone;
};

export const createDeliveryZoneService = async ({ name, fee }) => {
    const deliveryZone = await prisma.deliveryZone.create({
        data: { name, fee },
    });
    return deliveryZone;
};

export const updateDeliveryZoneService = async (id, { name, fee, isActive }) => {
    await getDeliveryZoneByIdService(id);

    const deliveryZone = await prisma.deliveryZone.update({
        where: { id },
        data: { name, fee, isActive },
    });
    return deliveryZone;
};