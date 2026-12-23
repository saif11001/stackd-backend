import prisma from "../../config/prisma.js";
import { AppError } from "../../middlewares/error.middleware.js";

export const getBranchesService = async () => {
    const branches = await prisma.branch.findMany({
        where: { isActive: true },
        omit: { capacity: true, seatsPerTable: true, holdMinutes: true },
        orderBy: { name: "asc" },
    });
    return branches;
};

export const getBranchByIdService = async (id) => {
    const branch = await prisma.branch.findUnique({
        where: { id, isActive: true },
        omit: { capacity: true, seatsPerTable: true, holdMinutes: true },
    });

    if (!branch) {
        throw new AppError("Branch not found", 404);
    }

    return branch;
};