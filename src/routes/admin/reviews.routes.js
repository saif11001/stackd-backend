import express from "express";
import { getReviews, getReviewById, updateReview } from "../../controllers/admin/reviews.controller.js";
import { idValidator } from "../../validation/common.js";
import { listReviewsValidator, updateReviewValidator } from "../../validation/reviews.validator.js";

const router = express.Router();

router.get('/', listReviewsValidator, getReviews);

router.get('/:id', idValidator, getReviewById);

router.patch('/:id', updateReviewValidator, updateReview);

export default router;