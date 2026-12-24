import { body, param } from "express-validator";
import { validate } from "../middlewares/validate.middleware.js";

export const required = (name) =>
    body(name).exists({ values: "null" }).withMessage(`${name} is required`).bail();

export const optional = (name, nullable = false) =>
    body(name).optional({ values: nullable ? "null" : "undefined" });

export const pick = (name, isRequired, nullable = false) =>
    isRequired ? required(name) : optional(name, nullable);

export const text = (name, isRequired, { min = 1, max = 255, nullable = false } = {}) =>
    pick(name, isRequired, nullable)
        .isString().withMessage(`${name} must be text`).bail()
        .trim()
        .isLength({ min, max }).withMessage(`${name} must be between ${min} and ${max} characters`);

export const int = (name, isRequired, { min, max, nullable = false } = {}) => {
    const range = {};
    if (min !== undefined) range.min = min;
    if (max !== undefined) range.max = max;

    return pick(name, isRequired, nullable)
        .isInt(range).withMessage(`${name} must be a whole number${min !== undefined ? ` from ${min}` : ""}${max !== undefined ? ` to ${max}` : ""}`)
        .toInt();
};

export const number = (name, isRequired, { min, gt, max, nullable = false } = {}) => {
    const range = {};
    if (min !== undefined) range.min = min;
    if (gt !== undefined) range.gt = gt;
    if (max !== undefined) range.max = max;

    return pick(name, isRequired, nullable)
        .isFloat(range).withMessage(`${name} must be a number${gt !== undefined ? ` greater than ${gt}` : ""}${min !== undefined ? ` of at least ${min}` : ""}${max !== undefined ? ` up to ${max}` : ""}`)
        .toFloat();
};

export const flag = (name, isRequired) =>
    pick(name, isRequired).isBoolean().withMessage(`${name} must be true or false`).toBoolean();

export const oneOf = (name, values, isRequired, nullable = false) =>
    pick(name, isRequired, nullable).isIn(values).withMessage(`${name} must be one of: ${values.join(", ")}`);

export const uuid = (name, isRequired, nullable = false) =>
    pick(name, isRequired, nullable).isUUID().withMessage(`${name} must be a valid id`);

export const time = (name, isRequired, nullable = false) =>
    pick(name, isRequired, nullable)
        .isString().bail()
        .matches(/^([01]\d|2[0-3]):[0-5]\d$/).withMessage(`${name} must be in HH:mm format`);

export const date = (name, isRequired, nullable = false) =>
    pick(name, isRequired, nullable)
        .isString().withMessage(`${name} must be a date`).bail()
        .isISO8601({ strict: true, strictSeparator: true }).withMessage(`${name} must be a valid date like 2027-01-10T20:00:00+02:00`).bail()
        .matches(/(Z|[+-]\d{2}:?\d{2})$/i).withMessage(`${name} must include a timezone, like +02:00 or Z`).bail()
        .toDate();

export const phoneField = (name = "phone") =>
    body(name)
        .isString().withMessage(`${name} is required`).bail()
        .customSanitizer((value) => {
            let phone = value
                .replace(/[٠-٩]/g, (digit) => "٠١٢٣٤٥٦٧٨٩".indexOf(digit))
                .replace(/[\s\-().]/g, "");

            if (phone.startsWith("+20")) {
                phone = `0${phone.slice(3)}`;
            } else if (phone.startsWith("0020")) {
                phone = `0${phone.slice(4)}`;
            } else if (phone.startsWith("20") && phone.length === 12) {
                phone = `0${phone.slice(2)}`;
            }

            return phone;
        })
        .matches(/^01[0125]\d{8}$/).withMessage(`${name} must be a valid Egyptian mobile number`);

export const codeField = (prefix, name = "code") =>
    body(name)
        .isString().withMessage(`${name} is required`).bail()
        .trim()
        .toUpperCase()
        .matches(new RegExp(`^${prefix}-[0-9A-F]{8}$`)).withMessage(`${name} is not valid`);

export const idParam = (name = "id") => param(name).isUUID().withMessage("Invalid id");

export const idValidator = [idParam(), validate];