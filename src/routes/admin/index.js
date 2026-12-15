import express from "express";

import ingredientsRoutes from "./ingredients.routes.js";

const router = express.Router();

router.use('/ingredients', ingredientsRoutes);

export default router;