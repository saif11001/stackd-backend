import { getProductByIdService, getProductsService } from "../../services/client/products.service.js";

export const getProducts = async (req, res) => {
    const products = await getProductsService();
    res.status(200).json({ success: true, products });
};

export const getProductById = async (req, res) => {
    const productId = req.params.id;
    const product = await getProductByIdService(productId);
    res.status(200).json({ success: true, product });
};