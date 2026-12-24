import { required } from "./common.js";
import { validate } from "../middlewares/validate.middleware.js";

export const loginValidator = [
    required("email").isString().withMessage("email must be text").bail().trim().isEmail().withMessage("email is not valid").bail().toLowerCase(),
    required("password").isString().withMessage("password must be text").bail().isLength({ min: 1, max: 128 }).withMessage("password is too long"),
    validate,
];
