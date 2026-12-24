import express from "express";
import { getProducts, getProductById, createProduct, updateProduct } from "../../controllers/admin/products.controller.js";
import { idValidator } from "../../validation/common.js";
import { createProductValidator, updateProductValidator } from "../../validation/products.validator.js";

const router = express.Router();

router.get('/', getProducts);

router.get('/:id', idValidator, getProductById);

router.post('/', createProductValidator, createProduct);

router.patch('/:id', updateProductValidator, updateProduct);

export default router;