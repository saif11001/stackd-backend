import express from "express";
import { createReview, getReviews } from "../../controllers/client/reviews.controller.js";
import { createLimiter } from "../../middlewares/rateLimit.middleware.js";
import { createReviewValidator } from "../../validation/reviews.validator.js";

const router = express.Router();

router.get('/', getReviews);

router.post('/', createLimiter, createReviewValidator, createReview);

export default router;