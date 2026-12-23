import { getBranchesService, getBranchByIdService, createBranchService, updateBranchService } from "../../services/admin/branches.service.js";

export const getBranches = async (req, res) => {
    const branches = await getBranchesService();
    res.status(200).json({ success: true, branches });
};

export const getBranchById = async (req, res) => {
    const branchId = req.params.id;
    const branch = await getBranchByIdService(branchId);
    res.status(200).json({ success: true, branch });
};

export const createBranch = async (req, res) => {
    const branch = await createBranchService(req.body ?? {});
    res.status(201).json({ success: true, branch });
};

export const updateBranch = async (req, res) => {
    const branchId = req.params.id;
    const branch = await updateBranchService(branchId, req.body ?? {});
    res.status(200).json({ success: true, branch });
};