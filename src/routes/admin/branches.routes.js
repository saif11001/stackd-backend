import express from "express";
import { getBranches, getBranchById, createBranch, updateBranch } from "../../controllers/admin/branches.controller.js";

const router = express.Router();

router.get('/', getBranches);

router.get('/:id', getBranchById);

router.post('/', createBranch);

router.patch('/:id', updateBranch);

export default router;