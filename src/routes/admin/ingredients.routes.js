import express from "express";
import { getIngredients, getIngredientById, createIngredient, updateIngredient } from "../../controllers/admin/ingredients.controller.js";
import { idValidator } from "../../validation/common.js";
import { createIngredientValidator, updateIngredientValidator } from "../../validation/ingredients.validator.js";

const router = express.Router();

router.get('/', getIngredients);

router.get('/:id', idValidator, getIngredientById);

router.post('/', createIngredientValidator, createIngredient);

router.patch('/:id', updateIngredientValidator, updateIngredient);

export default router;