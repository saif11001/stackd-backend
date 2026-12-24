import prisma from "../../config/prisma.js";
import { AppError } from "../../middlewares/error.middleware.js";

export const getBranchesService = async () => {
    const branches = await prisma.branch.findMany({
        orderBy: { name: "asc" },
    });
    return branches;
};

export const getBranchByIdService = async (id) => {
    const branch = await prisma.branch.findUnique({
        where: { id },
    });

    if (!branch) {
        throw new AppError("Branch not found", 404);
    }

    return branch;
};

export const createBranchService = async ({ name, address, phone, openTime, closeTime, capacity, seatsPerTable, reservationMinutes, holdMinutes, depositPerGuest }) => {
    const branch = await prisma.branch.create({
        data: { name, address, phone, openTime, closeTime, capacity, seatsPerTable, reservationMinutes, holdMinutes, depositPerGuest },
    });
    return branch;
};

export const updateBranchService = async (id, { name, address, phone, openTime, closeTime, capacity, seatsPerTable, reservationMinutes, holdMinutes, depositPerGuest, isActive }) => {
    await getBranchByIdService(id);

    const branch = await prisma.branch.update({
        where: { id },
        data: { name, address, phone, openTime, closeTime, capacity, seatsPerTable, reservationMinutes, holdMinutes, depositPerGuest, isActive },
    });
    return branch;
};
