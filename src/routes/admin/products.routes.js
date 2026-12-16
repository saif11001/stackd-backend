import express from "express";
import { createProduct, getProductById, getProducts, updateProduct } from "../../controllers/admin/products.controller.js";

const router = express.Router();

router.get('/', getProducts);

router.get('/:id', getProductById);

router.post('/', createProduct);

router.patch('/:id', updateProduct);

export default router;