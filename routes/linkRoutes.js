import express from "express";
import {
  createLink,
  redirectLink,
  getLinks,
  updateLink,
  deleteLink,
  getHistory,
  generateQrCodeForLink
} from "../controllers/linkController.js";
import { protect } from "../middalware/auth.js";

const router = express.Router();

router.post("/", protect, createLink);
router.get("/all", protect, getLinks);
router.put("/update/:id", protect, updateLink);
router.delete("/delete/:id", protect, deleteLink);
router.get("/:id", redirectLink); 
router.get("/hisotryFilter/:limit",protect,getHistory);


export default router;
