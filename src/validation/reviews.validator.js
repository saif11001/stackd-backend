import { query } from "express-validator";
import { validate } from "../middlewares/validate.middleware.js";
import { codeField, flag, idParam, int, phoneField, text } from "./common.js";

export const createReviewValidator = [
    codeField("STK"),
    phoneField(),
    int("rating", true, { min: 1, max: 5 }),
    text("comment", false, { max: 1000, nullable: true }),
    validate,
];

export const listReviewsValidator = [
    query("isVisible").optional().isIn(["true", "false"]).withMessage("isVisible must be true or false"),
    validate,
];

export const updateReviewValidator = [idParam(), flag("isVisible", true), validate];