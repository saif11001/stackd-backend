import { getIngredientsService, getIngredientByIdService, createIngredientService, updateIngredientService } from "../../services/admin/ingredients.service.js";

export const getIngredients = async (req, res) => {
    const ingredients = await getIngredientsService();
    res.status(200).json({ success: true, ingredients });
};

export const getIngredientById = async (req, res) => {
    const ingredientId = req.params.id;
    const ingredient = await getIngredientByIdService(ingredientId);
    res.status(200).json({ success: true, ingredient });
};

export const createIngredient = async (req, res) => {
    const ingredient = await createIngredientService(req.body ?? {});
    res.status(201).json({ success: true, ingredient });
};

export const updateIngredient = async (req, res) => {
    const ingredientId = req.params.id;
    const ingredient = await updateIngredientService(ingredientId, req.body ?? {});
    res.status(200).json({ success: true, ingredient });
};