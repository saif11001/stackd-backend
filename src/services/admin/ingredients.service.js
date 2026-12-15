import prisma from "../../config/prisma.js";
import { AppError } from "../../middlewares/error.middleware.js";

export const getIngredientsService = async () => {
    const ingredients = await prisma.ingredient.findMany({
        orderBy: { name: "asc" }
    })
    return ingredients;
};

export const getIngredientByIdService = async (id) => {
    const ingredient = await prisma.ingredient.findUnique({
        where: { id }
    });

    if (!ingredient) {
        throw new AppError("Ingredient not found", 404)
    }

    return ingredient;
};

export const createIngredientService = async ({ name, type, imageUrl, topImageUrl, price, cost, lowStockAlert, maxPerBurger, isRequired }) => {
    const ingredient = await prisma.ingredient.create({
        data: {
            name, type, imageUrl, topImageUrl, price, cost, lowStockAlert, maxPerBurger, isRequired
        }
    })
    return ingredient;
};

export const updateIngredientService = async (id, { name, type, imageUrl, topImageUrl, price, cost, lowStockAlert, maxPerBurger, isRequired, isActive }) => {
    await getIngredientByIdService(id);

    const ingredient = await prisma.ingredient.update({
        where: { id },
        data: { name, type, imageUrl, topImageUrl, price, cost, lowStockAlert, maxPerBurger, isRequired, isActive }
    })
    return ingredient;
};
