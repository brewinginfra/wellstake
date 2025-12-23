import challengeController from "../controllers/challenge.controller";
import { isAuth } from "../middleware/auth";

import { Router } from "express";

const router = Router();

router.get("/", isAuth, challengeController.getAllChallenges);

router.post("/", isAuth, challengeController.createChallenge);

router.get("/:id", isAuth, challengeController.getChallengeById);
router.get("/:id/join", isAuth, challengeController.joinChallenge);

router.post("/:id", (req, res) => {
	res.send({ message: "Update challenges!" });
});

router.delete("/:id", (req, res) => {
	res.send({ message: "Delete challenge!" });
});

router.post("/:id/start", (req, res) => {
	res.send({ message: "Start Challenge (ADMIN ROUTE)" });
});

export default router;
