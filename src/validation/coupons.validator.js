import { body } from "express-validator";
import { validate } from "../middlewares/validate.middleware.js";
import { date, flag, idParam, int, number, oneOf, phoneField, pick } from "./common.js";

const codeRule = (isRequired) =>
    pick("code", isRequired)
        .isString().withMessage("code must be text").bail()
        .trim()
        .toUpperCase()
        .matches(/^[A-Z0-9_-]{3,30}$/).withMessage("code must be 3 to 30 letters, numbers, - or _");

const adminRules = (isCreate) => [
    codeRule(isCreate),
    oneOf("type", ["PERCENT", "FIXED"], isCreate),
    number("value", isCreate, { gt: 0 }).custom((value, { req }) => {
        if (req.body.type === "PERCENT" && value > 100) {
            throw new Error("value cannot exceed 100 for a percent coupon");
        }
        return true;
    }),
    number("minSubtotal", false, { min: 0, nullable: true }),
    int("maxUses", false, { min: 1, nullable: true }),
    date("startsAt", false, true),
    date("expiresAt", false, true).custom((value, { req }) => {
        if (value instanceof Date && req.body.startsAt instanceof Date && value <= req.body.startsAt) {
            throw new Error("expiresAt must be after startsAt");
        }
        return true;
    }),
    ...(isCreate ? [] : [flag("isActive", false)]),
    validate,
];

export const validateCouponValidator = [
    body("code")
        .isString().withMessage("code is required").bail()
        .trim()
        .toUpperCase()
        .matches(/^[A-Z0-9_-]{3,30}$/).withMessage("code is not valid"),
    body("subtotal").isFloat({ gt: 0 }).withMessage("subtotal must be a number greater than 0").toFloat(),
    phoneField(),
    validate,
];

export const createCouponValidator = adminRules(true);

export const updateCouponValidator = [idParam(), ...adminRules(false)];