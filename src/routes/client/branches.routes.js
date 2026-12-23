import express from "express";
import { getBranches, getBranchById } from "../../controllers/client/branches.controller.js";

const router = express.Router();

router.get('/', getBranches);

router.get('/:id', getBranchById);

export default router;