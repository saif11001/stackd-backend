import express from "express";
import { getProducts, getProductById } from "../../controllers/client/products.controller.js";
import { idValidator } from "../../validation/common.js";

const router = express.Router();

router.get('/', getProducts);

router.get('/:id', idValidator, getProductById);

export default router;