import express from "express";
import { getBranches, getBranchById, createBranch, updateBranch } from "../../controllers/admin/branches.controller.js";
import { idValidator } from "../../validation/common.js";
import { createBranchValidator, updateBranchValidator } from "../../validation/branches.validator.js";

const router = express.Router();

router.get('/', getBranches);

router.get('/:id', idValidator, getBranchById);

router.post('/', createBranchValidator, createBranch);

router.patch('/:id', updateBranchValidator, updateBranch);

export default router;