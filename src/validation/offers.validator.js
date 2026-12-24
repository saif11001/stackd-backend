import { body } from "express-validator";
import { validate } from "../middlewares/validate.middleware.js";
import { date, flag, idParam, int, oneOf, optional, required, text, time } from "./common.js";

const rules = (isCreate) => [
    text("title", isCreate, { min: 2, max: 100 }),
    text("description", false, { max: 500, nullable: true }),
    text("imageUrl", false, { max: 500, nullable: true }),
    oneOf("type", ["TIMED", "BUY_GET", "QUANTITY"], isCreate),
    ...(isCreate ? [] : [flag("isActive", false)]),

    date("startsAt", false, true),
    date("expiresAt", false, true).custom((value, { req }) => {
        if (value instanceof Date && req.body.startsAt instanceof Date && value <= req.body.startsAt) {
            throw new Error("expiresAt must be after startsAt");
        }
        return true;
    }),
    time("startTime", false, true),
    time("endTime", false, true),
    body("startTime").custom((value, { req }) => {
        const { startTime, endTime } = req.body;
        const hasStart = startTime !== undefined;
        const hasEnd = endTime !== undefined;

        if (hasStart !== hasEnd || (startTime === null) !== (endTime === null)) {
            throw new Error("startTime and endTime must be sent together");
        }
        if (startTime && startTime === endTime) {
            throw new Error("startTime and endTime cannot be the same");
        }
        return true;
    }),
    optional("daysOfWeek", true)
        .isArray({ max: 7 }).withMessage("daysOfWeek must be a list of up to 7 days").bail()
        .custom((days) => {
            if (days.some((day) => !Number.isInteger(day) || day < 0 || day > 6) || new Set(days).size !== days.length) {
                throw new Error("daysOfWeek must be unique numbers from 0 (Sunday) to 6 (Saturday)");
            }
            return true;
        }),
    int("maxUses", false, { min: 1, nullable: true }),
    int("maxUsesPerDay", false, { min: 1, nullable: true }),
    flag("oncePerPhone", false),
    flag("allowCoupon", false),

    (isCreate ? required("items") : optional("items"))
        .isArray({ min: 1, max: 10 }).withMessage("items must be a list of 1 to 10"),
    body("items.*.productSizeId").isUUID().withMessage("productSizeId must be a valid id"),
    body("items.*.sideItemId").optional({ values: "null" }).isUUID().withMessage("sideItemId must be a valid id"),
    body("items.*.quantity").isInt({ min: 1, max: 20 }).withMessage("quantity must be a whole number from 1 to 20").toInt(),
    body("items.*.discountType").optional({ values: "null" }).isIn(["PERCENT", "FIXED"]).withMessage("discountType must be PERCENT or FIXED"),
    body("items.*.discountValue").optional({ values: "null" }).isFloat({ gt: 0 }).withMessage("discountValue must be a number greater than 0").toFloat(),

    optional("gifts", true)
        .isArray({ max: 10 }).withMessage("gifts must be a list of up to 10").bail()
        .custom((gifts) => {
            if (gifts.some((gift) => Boolean(gift?.productSizeId) === Boolean(gift?.sideItemId))) {
                throw new Error("Each gift must be either a sandwich (productSizeId) or a side item (sideItemId), not both and not none");
            }
            return true;
        }),
    body("gifts.*.productSizeId").optional({ values: "null" }).isUUID().withMessage("productSizeId must be a valid id"),
    body("gifts.*.sideItemId").optional({ values: "null" }).isUUID().withMessage("sideItemId must be a valid id"),
    body("gifts.*.quantity").isInt({ min: 1, max: 20 }).withMessage("gift quantity must be a whole number from 1 to 20").toInt(),

    body("type").custom((type, { req }) => {
        if (!type) {
            return true;
        }

        const { items, gifts, startTime, daysOfWeek, startsAt, expiresAt } = req.body;

        if (!isCreate && items === undefined) {
            throw new Error("When you change the offer type, send items and gifts too");
        }

        const lines = Array.isArray(items) ? items : [];
        const giftList = Array.isArray(gifts) ? gifts : [];
        const hasDiscount = (line) => line?.discountType != null || line?.discountValue != null;

        if (type === "TIMED") {
            if (lines.some((line) => line?.discountType == null || line?.discountValue == null)) {
                throw new Error("Every item in a timed offer needs discountType and discountValue");
            }
            if (giftList.length > 0) {
                throw new Error("Timed offers cannot have gifts");
            }
            const hasWindow = Boolean(startTime) || (Array.isArray(daysOfWeek) && daysOfWeek.length > 0) || Boolean(startsAt) || Boolean(expiresAt);
            if (isCreate && !hasWindow) {
                throw new Error("Timed offers need a time window (hours, days, or start and end dates)");
            }
            return true;
        }

        if (lines.some(hasDiscount)) {
            throw new Error("Only timed offers can have a discount on items");
        }
        if (giftList.length === 0) {
            throw new Error("This offer type needs at least one gift");
        }
        if (type === "QUANTITY" && (lines.length !== 1 || lines[0].quantity < 2)) {
            throw new Error("Quantity offer needs exactly one item with quantity 2 or more");
        }
        return true;
    }),

    body("items").optional().custom((items) => {
        if (Array.isArray(items) && items.some((line) => line?.discountType === "PERCENT" && Number(line.discountValue) > 100)) {
            throw new Error("A percent discount cannot exceed 100");
        }
        return true;
    }),
    validate,
];

export const createOfferValidator = rules(true);

export const updateOfferValidator = [idParam(), ...rules(false)];