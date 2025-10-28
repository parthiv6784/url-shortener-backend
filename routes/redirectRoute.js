import express from "express";
import {
redirectLink,
} from "../controllers/linkController.js";
import { protect } from "../middalware/auth.js";

const router = express.Router();
router.get("/:id", redirectLink); 



export default router;
