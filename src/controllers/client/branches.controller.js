import { getBranchesService, getBranchByIdService } from "../../services/client/branches.service.js";

export const getBranches = async (req, res) => {
    const branches = await getBranchesService();
    res.status(200).json({ success: true, branches });
};

export const getBranchById = async (req, res) => {
    const branchId = req.params.id;
    const branch = await getBranchByIdService(branchId);
    res.status(200).json({ success: true, branch });
};