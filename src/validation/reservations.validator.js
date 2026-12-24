import { body, query } from "express-validator";
import { validate } from "../middlewares/validate.middleware.js";
import { codeField, date, flag, idParam, int, oneOf, phoneField, text, uuid } from "./common.js";

const statuses = ["PENDING", "CONFIRMED", "CANCELLED", "COMPLETED", "NO_SHOW", "EXPIRED"];

export const createReservationValidator = [
    uuid("branchId", true),
    text("customerName", true, { min: 2, max: 100 }),
    phoneField(),
    int("guests", true, { min: 1, max: 100 }),
    date("startsAt", true),
    text("notes", false, { max: 300, nullable: true }),
    validate,
];

export const payReservationValidator = [codeField("RSV"), phoneField(), validate];

export const trackReservationValidator = [codeField("RSV"), phoneField(), validate];

export const cancelReservationValidator = [codeField("RSV"), phoneField(), validate];

export const listReservationsValidator = [
    query("status").optional().isIn(statuses).withMessage(`status must be one of: ${statuses.join(", ")}`),
    query("branchId").optional().isUUID().withMessage("branchId must be a valid id"),
    query("date")
        .optional()
        .isDate({ format: "YYYY-MM-DD", strictMode: true, delimiters: ["-"] })
        .withMessage("date must be in YYYY-MM-DD format"),
    validate,
];

export const updateReservationValidator = [
    idParam(),
    oneOf("status", statuses, false),
    flag("depositPaid", false),
    body("status").custom((value, { req }) => {
        if (req.body.status === undefined && req.body.depositPaid === undefined) {
            throw new Error("Send status or depositPaid");
        }
        return true;
    }),
    validate,
];