import { getIngredientsService, getIngredientByIdService } from "../../services/client/ingredients.service.js";

export const getIngredients = async (req, res) => {
    const ingredients = await getIngredientsService();
    res.status(200).json({ success: true, ingredients });
}

export const getIngredientById = async (req, res) => {
    const ingredientId = req.params.id;
    const ingredient = await getIngredientByIdService(ingredientId);
    res.status(200).json({ success: true, ingredient });
}
