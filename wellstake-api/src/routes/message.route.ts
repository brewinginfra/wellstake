import { Router } from "express";

import messageController from "../controllers/message.controller";
import { isAuth } from "../middleware/auth";

const router = Router();

router.post("/", isAuth, messageController.sendMessage);
router.get("/:challengeId", isAuth, messageController.getMessages);

export default router;
