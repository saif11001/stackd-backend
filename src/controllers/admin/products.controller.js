import { getProductsService, getProductByIdService, createProductService, updateProductService } from "../../services/admin/products.service.js";

export const getProducts = async (req, res) => {
    const products = await getProductsService();
    res.status(200).json({ success: true, products });
};

export const getProductById = async (req, res) => {
    const productId = req.params.id;
    const product = await getProductByIdService(productId);
    res.status(200).json({ success: true, product });
};

export const createProduct = async (req, res) => {
    const product = await createProductService(req.body ?? {});
    res.status(201).json({ success: true, product });
};

export const updateProduct = async (req, res) => {
    const productId = req.params.id;
    const product = await updateProductService(productId, req.body ?? {});
    res.status(200).json({ success: true, product });
};