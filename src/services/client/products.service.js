import prisma from "../../config/prisma.js";
import { AppError } from "../../middlewares/error.middleware.js";

const productInclude = {
    sizes: {
        orderBy: { price: "asc" },
        select: {
            id: true,
            size: true,
            price: true,
            recipeItems: {
                select: {
                    quantity: true,
                    ingredient: {
                        select: { id: true, name: true, type: true, imageUrl: true, topImageUrl: true },
                    },
                },
            },
        },
    },
};

export const getProductsService = async () => {
    const products = await prisma.product.findMany({
        where: { isActive: true },
        include: productInclude,
        orderBy: { title: "asc" },
    });
    return products;
};

export const getProductByIdService = async (id) => {
    const product = await prisma.product.findUnique({
        where: { id, isActive: true },
        include: productInclude,
    });

    if (!product) {
        throw new AppError("Product not found", 404);
    }
    return product;
};