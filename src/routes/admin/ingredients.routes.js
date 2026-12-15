import express from "express";
import { createIngredient, getIngredientById, getIngredients, updateIngredient } from "../../controllers/admin/ingredients.controller.js";

const router = express.Router();

router.get('/', getIngredients);

router.get('/:id', getIngredientById);

router.post("/", createIngredient);

router.patch("/:id", updateIngredient);

export default router;