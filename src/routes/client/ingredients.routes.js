import express from "express";
import { getIngredients, getIngredientById } from "../../controllers/client/ingredients.controller.js";
import { idValidator } from "../../validation/common.js";

const router = express.Router();

router.get('/', getIngredients);

router.get('/:id', idValidator, getIngredientById);

export default router;