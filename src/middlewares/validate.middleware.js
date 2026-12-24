import { validationResult } from "express-validator";
import { AppError } from "./error.middleware.js";

export const validate = (req, res, next) => {
    const errors = validationResult(req);

    if (errors.isEmpty()) {
        return next();
    }

    const message = errors
        .array({ onlyFirstError: true })
        .map((error) => `${error.path}: ${error.msg}`)
        .join(", ");

    throw new AppError(message, 400);
};