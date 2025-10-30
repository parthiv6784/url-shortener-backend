import express from "express";
import {
    generateQrCodeForLink,
} from "../controllers/linkController.js";
import { protect } from "../middalware/auth.js";

const router = express.Router();
router.post("/:id", protect,generateQrCodeForLink); 



export default router;
