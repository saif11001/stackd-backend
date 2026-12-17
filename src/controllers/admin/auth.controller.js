import { loginService } from "../../services/admin/auth.service.js";

const cookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
};

export const login = async (req, res) => {
    const { token, admin } = await loginService(req.body ?? {});
    res.cookie("token", token, { ...cookieOptions, maxAge: 24 * 60 * 60 * 1000 });
    res.status(200).json({ success: true, admin });
}

export const logout = async (req, res) => {
    res.clearCookie("token", cookieOptions);
    res.status(200).json({ success: true });
}

export const getMe = async (req, res) => {
    res.status(200).json({ success: true, admin: req.admin });
}

