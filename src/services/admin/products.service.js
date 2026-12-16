import prisma from "../../config/prisma.js"
import { AppError } from "../../middlewares/error.middleware.js";

const productInclude = {
    sizes: {
        orderBy: { price: "asc" },
        include: {
            recipeItems: { include: { ingredient: true } },
        },
    },
};

export const getProductsService = async () => {
    const products = await prisma.product.findMany({
        include: productInclude,
        orderBy: { title: "asc" }
    });

    return products;
};

export const getProductByIdService = async (id) => {
    const product = await prisma.product.findUnique({
        where: { id },
        include: productInclude
    });

    if (!product) {
        throw new AppError("Product not found", 404);
    }

    return product;
};

export const createProductService = async ({ title, description, imageUrl, sizes }) => {
    if (!Array.isArray(sizes) || sizes.length === 0) {
        throw new AppError("At least one size is required", 400);
    }

    const product = await prisma.product.create({
        data: {
            title,
            description,
            imageUrl,
            sizes: {
                create: sizes.map(({ size, price, recipe = [] }) => ({
                    size,
                    price,
                    recipeItems: {
                        create: recipe.map(({ ingredientId, quantity }) => ({ ingredientId, quantity })),
                    },
                })),
            },
        },
        include: productInclude
    });

    return product;
};

export const updateProductService = async (id, { title, description, imageUrl, isActive, sizes }) => {
    await getProductByIdService(id);

    await prisma.$transaction(async (tx) => {
        await tx.product.update({
            where: { id },
            data: { title, description, imageUrl, isActive },
        });

        for (const { size, price, recipe } of sizes ?? []) {
            const productSize = await tx.productSize.upsert({
                where: { productId_size: { productId: id, size } },
                update: { price },
                create: { productId: id, size, price },
            });

            if (Array.isArray(recipe)) {
                await tx.recipeItem.deleteMany({ where: { productSizeId: productSize.id } });
                await tx.recipeItem.createMany({
                    data: recipe.map(({ ingredientId, quantity }) => ({
                        productSizeId: productSize.id,
                        ingredientId,
                        quantity,
                    })),
                });
            }
        }
    });

    return getProductByIdService(id);
};