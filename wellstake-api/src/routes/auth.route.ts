import express, { type RequestHandler } from "express";
import authController from "../controllers/auth.controller";
const router = express.Router();

router.post("/login", authController.login);

export default router;
