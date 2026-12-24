import { validate } from "../middlewares/validate.middleware.js";
import { flag, idParam, int, number, text, time } from "./common.js";

const rules = (isCreate) => [
    text("name", isCreate, { min: 2, max: 100 }),
    text("address", isCreate, { min: 5, max: 300 }),
    text("phone", isCreate, { min: 7, max: 20 }).matches(/^\+?[0-9\s\-()]+$/).withMessage("phone is not valid"),
    time("openTime", isCreate),
    time("closeTime", isCreate).custom((value, { req }) => {
        if (value === req.body.openTime) {
            throw new Error("closeTime cannot be the same as openTime");
        }
        return true;
    }),
    int("capacity", isCreate, { min: 1, max: 500 }),
    int("seatsPerTable", false, { min: 1, max: 20 }),
    int("reservationMinutes", false, { min: 15, max: 480 }),
    int("holdMinutes", false, { min: 1, max: 180 }),
    number("depositPerGuest", false, { min: 0 }),
    ...(isCreate ? [] : [flag("isActive", false)]),
    validate,
];

export const createBranchValidator = rules(true);

export const updateBranchValidator = [idParam(), ...rules(false)];