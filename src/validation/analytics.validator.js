import { query } from "express-validator";
import { validate } from "../middlewares/validate.middleware.js";

export const productsAnalyticsValidator = [
    query("from")
        .optional()
        .isDate({ format: "YYYY-MM-DD", strictMode: true, delimiters: ["-"] })
        .withMessage("from must be in YYYY-MM-DD format"),
    query("to")
        .optional()
        .isDate({ format: "YYYY-MM-DD", strictMode: true, delimiters: ["-"] })
        .withMessage("to must be in YYYY-MM-DD format")
        .bail()
        .custom((value, { req }) => {
            if (req.query.from && value < req.query.from) {
                throw new Error("to must be on or after from");
            }
            return true;
        }),
    validate,
];