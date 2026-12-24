import express from "express";
import { createReview, getReviews } from "../../controllers/client/reviews.controller.js";
import { createLimiter } from "../../middlewares/rateLimit.middleware.js";

const router = express.Router();

router.get('/', getReviews);

router.post('/', createLimiter, createReviewValidator, createReview);

export default router;