import { body, query } from "express-validator";
import { validate } from "../middlewares/validate.middleware.js";
import { oneOf, text, uuid } from "./common.js";

export const updateStockValidator = [
    uuid("ingredientId", false),
    uuid("sideItemId", false),
    body("ingredientId").custom((value, { req }) => {
        const { ingredientId, sideItemId } = req.body;
        if ((ingredientId === undefined) === (sideItemId === undefined)) {
            throw new Error("Send either ingredientId or sideItemId");
        }
        return true;
    }),
    oneOf("reason", ["RESTOCK", "WASTE", "ADJUSTMENT"], true),
    body("quantity")
        .exists({ values: "null" }).withMessage("quantity is required").bail()
        .isInt({ min: 0 }).withMessage("quantity must be a whole number of 0 or more").bail()
        .toInt()
        .custom((value, { req }) => {
            if (req.body.reason !== "ADJUSTMENT" && value < 1) {
                throw new Error("quantity must be at least 1 for RESTOCK and WASTE");
            }
            return true;
        }),
    text("note", false, { max: 200, nullable: true }),
    validate,
];

export const stockLogsValidator = [
    query("ingredientId").optional().isUUID().withMessage("ingredientId must be a valid id"),
    query("sideItemId").optional().isUUID().withMessage("sideItemId must be a valid id"),
    query("orderId").optional().isUUID().withMessage("orderId must be a valid id"),
    validate,
];