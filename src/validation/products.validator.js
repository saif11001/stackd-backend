import { body } from "express-validator";
import { validate } from "../middlewares/validate.middleware.js";
import { flag, idParam, optional, required, text } from "./common.js";

const rules = (isCreate) => [
    text("title", isCreate, { min: 2, max: 100 }),
    text("description", isCreate, { min: 1, max: 1000 }),
    text("imageUrl", isCreate, { max: 500 }),
    ...(isCreate ? [] : [flag("isActive", false)]),

    (isCreate ? required("sizes") : optional("sizes"))
        .isArray({ min: 1, max: 3 }).withMessage("sizes must be a list of 1 to 3").bail()
        .custom((sizes) => {
            const names = sizes.map((item) => item?.size);
            if (new Set(names).size !== names.length) {
                throw new Error("sizes cannot repeat the same size");
            }
            return true;
        }),
    body("sizes.*.size").isIn(["SINGLE", "DOUBLE", "TRIPLE"]).withMessage("size must be one of: SINGLE, DOUBLE, TRIPLE"),
    (isCreate ? body("sizes.*.price") : body("sizes.*.price").optional())
        .isFloat({ gt: 0 }).withMessage("price must be a number greater than 0")
        .toFloat(),
    body("sizes.*.recipe")
        .optional()
        .isArray({ max: 30 }).withMessage("recipe must be a list of up to 30").bail()
        .custom((recipe) => {
            const ids = recipe.map((line) => line?.ingredientId);
            if (new Set(ids).size !== ids.length) {
                throw new Error("recipe cannot repeat the same ingredient");
            }
            return true;
        }),
    body("sizes.*.recipe.*.ingredientId").isUUID().withMessage("ingredientId must be a valid id"),
    body("sizes.*.recipe.*.quantity").isInt({ min: 1, max: 50 }).withMessage("recipe quantity must be a whole number from 1 to 50").toInt(),
    validate,
];

export const createProductValidator = rules(true);

export const updateProductValidator = [idParam(), ...rules(false)];