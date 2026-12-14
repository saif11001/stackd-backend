import express from "express";

import ingredientsRoutes from './ingredients.routes.js';
import productsRoutes from './products.routes.js';

const router = express.Router();

router.use('/ingredients', ingredientsRoutes);

router.use('/products', productsRoutes);

export default router;