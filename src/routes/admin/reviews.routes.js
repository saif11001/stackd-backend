import express from "express";
import { getReviews, getReviewById, updateReview } from "../../controllers/admin/reviews.controller.js";

const router = express.Router();

router.get('/', getReviews);

router.get('/:id', getReviewById);

router.patch('/:id', updateReview);

export default router;