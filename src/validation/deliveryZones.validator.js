import { validate } from "../middlewares/validate.middleware.js";
import { flag, idParam, number, text } from "./common.js";

const rules = (isCreate) => [
    text("name", isCreate, { min: 2, max: 100 }),
    number("fee", isCreate, { min: 0 }),
    ...(isCreate ? [] : [flag("isActive", false)]),
    validate,
];

export const createDeliveryZoneValidator = rules(true);

export const updateDeliveryZoneValidator = [idParam(), ...rules(false)];