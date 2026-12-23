import prisma from "../../config/prisma.js";
import { AppError } from "../../middlewares/error.middleware.js";

export const getStockService = async () => {
    const [ingredients, sideItems] = await Promise.all([
        prisma.ingredient.findMany({
            select: { id: true, name: true, type: true, stock: true, lowStockAlert: true, isActive: true },
            orderBy: [{ type: "asc" }, { name: "asc" }],
        }),
        prisma.sideItem.findMany({
            select: { id: true, name: true, type: true, size: true, stock: true, lowStockAlert: true, isActive: true },
            orderBy: [{ type: "asc" }, { name: "asc" }],
        }),
    ]);

    return { ingredients, sideItems };
};

export const updateStockService = async ({ ingredientId, sideItemId, reason, quantity, note }, adminId) => {
    const id = ingredientId ?? sideItemId;
    const isIngredient = Boolean(ingredientId);

    const item = await prisma.$transaction(async (tx) => {
        const model = isIngredient ? tx.ingredient : tx.sideItem;

        const current = await model.findUnique({
            where: { id },
            select: {
                id: true,
                name: true,
                stock: true,
                ...(isIngredient ? {} : { _count: { select: { comboComponents: true } } }),
            },
        });

        if (!current) {
            throw new AppError(isIngredient ? "Ingredient not found" : "Side item not found", 404);
        }

        if (!isIngredient && current._count.comboComponents > 0) {
            throw new AppError("This combo has no stock of its own, update its components instead", 400);
        }

        let change = 0;
        if (reason === "RESTOCK") {
            change = quantity;
        } else if (reason === "WASTE") {
            change = -quantity;
        } else if (reason === "ADJUSTMENT") {
            change = quantity - current.stock;
        }

        const newStock = current.stock + change;
        if (newStock < 0) {
            throw new AppError(`Not enough stock of ${current.name}`, 400);
        }

        if (change === 0) {
            return { id: current.id, name: current.name, stock: current.stock };
        }

        const updated = await model.updateMany({
            where: { id, stock: current.stock },
            data: { stock: newStock },
        });

        if (updated.count === 0) {
            throw new AppError("Stock was changed by someone else, try again", 409);
        }

        await tx.stockLog.create({
            data: {
                ingredientId: isIngredient ? id : null,
                sideItemId: isIngredient ? null : id,
                change,
                reason,
                note,
                adminId,
            },
        });

        return { id: current.id, name: current.name, stock: newStock };
    });

    return item;
};

export const getStockLogsService = async ({ ingredientId, sideItemId, orderId }) => {
    const logs = await prisma.stockLog.findMany({
        where: { ingredientId, sideItemId, orderId },
        include: {
            ingredient: { select: { name: true } },
            sideItem: { select: { name: true, size: true } },
            order: { select: { code: true } },
            admin: { select: { name: true } },
        },
        orderBy: { createdAt: "desc" },
        take: 200,
    });
    return logs;
};