import { validate } from "../middlewares/validate.middleware.js";
import { flag, idParam, int, number, oneOf, text } from "./common.js";

const types = ["BUN", "PATTY", "CHEESE", "BACON", "TOPPING", "VEGGIE", "SAUCE"];

const rules = (isCreate) => [
    text("name", isCreate, { min: 2, max: 80 }),
    oneOf("type", types, isCreate),
    text("imageUrl", isCreate, { max: 500 }),
    text("topImageUrl", false, { max: 500, nullable: true }),
    number("price", isCreate, { min: 0 }),
    number("cost", isCreate, { min: 0 }),
    int("lowStockAlert", false, { min: 0 }),
    int("maxPerBurger", false, { min: 1, max: 10 }),
    flag("isRequired", false),
    ...(isCreate ? [] : [flag("isActive", false)]),
    validate,
];

export const createIngredientValidator = rules(true);

export const updateIngredientValidator = [idParam(), ...rules(false)];