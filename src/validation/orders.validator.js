import { body, query } from "express-validator";
import { validate } from "../middlewares/validate.middleware.js";
import { codeField, idParam, oneOf, phoneField, text, uuid } from "./common.js";

const statuses = ["PENDING", "CONFIRMED", "PREPARING", "OUT_FOR_DELIVERY", "DELIVERED", "CANCELLED"];

export const createOrderValidator = [
    text("customerName", true, { min: 2, max: 100 }),
    phoneField(),
    text("address", true, { min: 5, max: 500 }),
    text("notes", false, { max: 500, nullable: true }),
    uuid("zoneId", true),
    oneOf("paymentMethod", ["CASH", "ONLINE"], false),
    body("couponCode")
        .optional({ values: "falsy" })
        .isString().withMessage("couponCode must be text").bail()
        .trim()
        .toUpperCase()
        .matches(/^[A-Z0-9_-]{3,30}$/).withMessage("couponCode is not valid"),

    body("items").optional({ values: "null" }).isArray({ max: 20 }).withMessage("items must be a list of up to 20"),
    body("items.*.productSizeId").isUUID().withMessage("productSizeId must be a valid id"),
    body("items.*.quantity").isInt({ min: 1, max: 20 }).withMessage("quantity must be a whole number from 1 to 20").toInt(),

    body("customItems").optional({ values: "null" }).isArray({ max: 10 }).withMessage("customItems must be a list of up to 10"),
    body("customItems.*.quantity").isInt({ min: 1, max: 20 }).withMessage("quantity must be a whole number from 1 to 20").toInt(),
    body("customItems.*.ingredients").isArray({ min: 1, max: 30 }).withMessage("ingredients must be a list of 1 to 30"),
    body("customItems.*.ingredients.*.ingredientId").isUUID().withMessage("ingredientId must be a valid id"),
    body("customItems.*.ingredients.*.quantity").isInt({ min: 1, max: 10 }).withMessage("ingredient quantity must be a whole number from 1 to 10").toInt(),

    body("sideItems").optional({ values: "null" }).isArray({ max: 20 }).withMessage("sideItems must be a list of up to 20"),
    body("sideItems.*.sideItemId").isUUID().withMessage("sideItemId must be a valid id"),
    body("sideItems.*.quantity").isInt({ min: 1, max: 20 }).withMessage("quantity must be a whole number from 1 to 20").toInt(),

    body("offers").optional({ values: "null" }).isArray({ max: 10 }).withMessage("offers must be a list of up to 10"),
    body("offers.*.offerId").isUUID().withMessage("offerId must be a valid id"),
    body("offers.*.quantity").isInt({ min: 1, max: 10 }).withMessage("quantity must be a whole number from 1 to 10").toInt(),
    body("offers.*.offerItemId").optional({ values: "null" }).isUUID().withMessage("offerItemId must be a valid id"),

    body("items").custom((value, { req }) => {
        const { items, customItems, sideItems, offers } = req.body;
        const total = [items, customItems, sideItems, offers].reduce(
            (sum, list) => sum + (Array.isArray(list) ? list.length : 0),
            0
        );
        if (total === 0) {
            throw new Error("Order is empty");
        }
        return true;
    }),
    validate,
];

export const trackOrderValidator = [codeField("STK"), phoneField(), validate];

export const listOrdersValidator = [
    query("status").optional().isIn(statuses).withMessage(`status must be one of: ${statuses.join(", ")}`),
    validate,
];

export const updateOrderStatusValidator = [
    idParam(),
    oneOf("status", statuses, true),
    text("note", false, { max: 300, nullable: true }),
    validate,
];