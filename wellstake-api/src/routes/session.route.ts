import { Router } from "express";
import sessionController from "../controllers/session.controller";
import { isAuth } from "../middleware/auth";

const router = Router();

router.get(
	"/:challengeId",
	isAuth,
	sessionController.createSessionOnChallengeId,
);

export default router;
