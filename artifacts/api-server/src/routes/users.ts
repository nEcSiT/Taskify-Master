import { Router, type IRouter } from "express";
import { getAuth } from "@clerk/express";
import { requireAuth } from "../middlewares/requireAuth";

const router: IRouter = Router();

router.get("/users/me", requireAuth, async (req, res): Promise<void> => {
  const auth = getAuth(req);
  res.json({
    id: req.userId,
    firstName: null,
    lastName: null,
    email: auth?.sessionClaims?.email as string ?? "",
    imageUrl: null,
  });
});

export default router;
