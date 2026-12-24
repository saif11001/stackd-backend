import express from "express";
import { getBranches, getBranchById } from "../../controllers/client/branches.controller.js";
import { idValidator } from "../../validation/common.js";

const router = express.Router();

router.get('/', getBranches);

router.get('/:id', idValidator, getBranchById);

export default router;