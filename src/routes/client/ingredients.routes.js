import express from "express";
import { getIngredients, getIngredientById } from "../../controllers/client/ingredients.controller.js";

const router = express.Router();

router.get("/", getIngredients);

router.get("/:id", getIngredientById);

export default router;