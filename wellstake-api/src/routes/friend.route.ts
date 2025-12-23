import { Router } from "express";
import friendController from "../controllers/friend.controller";
import { isAuth } from "../middleware/auth";

const router = Router();

router.get("/search/:username", isAuth, friendController.searchUserByUsername);
router.post("/add", isAuth, friendController.addFriend);
router.get("/list", isAuth, friendController.getFriends);
router.get("/accept/:friendId", isAuth, friendController.acceptFriendRequest);

export default router;
