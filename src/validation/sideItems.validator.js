import { body } from "express-validator";
import { validate } from "../middlewares/validate.middleware.js";
import { flag, idParam, int, number, oneOf, optional, text } from "./common.js";

const rules = (isCreate) => [
    text("name", isCreate, { min: 2, max: 80 }),
    oneOf("type", ["FRIES", "DRINK", "COMBO"], isCreate),
    oneOf("size", ["ONE_SIZE", "SMALL", "MEDIUM", "LARGE"], false),
    number("price", isCreate, { min: 0 }),
    number("cost", false, { min: 0 }),
    int("lowStockAlert", false, { min: 0 }),
    ...(isCreate
        ? [int("stock", false, { min: 0 })]
        : [
            flag("isActive", false),
            body("stock").not().exists().withMessage("stock cannot be changed here, use the stock endpoint"),
        ]),
    optional("components", true)
        .isArray({ max: 10 }).withMessage("components must be a list of up to 10").bail()
        .custom((components) => {
            const ids = components.map((component) => component?.componentId);
            if (new Set(ids).size !== ids.length) {
                throw new Error("components cannot repeat the same item");
            }
            return true;
        }),
    body("components.*.componentId").isUUID().withMessage("componentId must be a valid id"),
    body("components.*.quantity").isInt({ min: 1, max: 20 }).withMessage("component quantity must be a whole number from 1 to 20").toInt(),
    validate,
];

export const createSideItemValidator = rules(true);

export const updateSideItemValidator = [idParam(), ...rules(false)];