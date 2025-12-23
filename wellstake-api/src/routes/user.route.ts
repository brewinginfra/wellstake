import { Router } from "express";

import userController from "../controllers/user.controller";
import { isAuth } from "../middleware/auth";

const router = Router();

router.get("/", isAuth, userController.getUserDetails);

router.post("/", (req, res) => {
	res.send({ message: "Update user details!" });
});

router.delete("/", (req, res) => {
	res.send({ message: "Delete user!" });
});

router.post("/check/:username", userController.checkUsernameAvailability);
router.post("/profile/update", isAuth, userController.updateUserProfile);
router.post("/wallet/balance", isAuth, userController.getUserWalletBalance);
router.get("/:username", isAuth, userController.getUserByUsername);

export default router;
