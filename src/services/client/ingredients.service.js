import prisma from "../../config/prisma.js";
import { AppError } from "../../middlewares/error.middleware.js";

export const getIngredientsService = async () => {
    const ingredients = await prisma.ingredient.findMany({
        where: { isActive: true },
        omit: { cost: true, stock: true, lowStockAlert: true },
        orderBy: { name: "asc" },
    })
    return ingredients;
};

export const getIngredientByIdService = async (id) => {
    const ingredient = await prisma.ingredient.findUnique({
        where: { id },
        omit: { cost: true, stock: true, lowStockAlert: true },
    });
    if (!ingredient) {
        throw new AppError("Ingredient not found", 404);
    }
    return ingredient;
};

