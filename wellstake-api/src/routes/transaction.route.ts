import { Router } from "express";

import transactionController from "../controllers/transaction.controller";
import { isAuth } from "../middleware/auth";

const router = Router();

router.post(
	"/:transactionId/update",
	isAuth,
	transactionController.updateTransactionStatus,
);

export default router;
