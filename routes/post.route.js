import express from "express";
import {
  createPost,
  getUserPosts,
  getSinglePost,
  getAllPosts,
  updatePost,
  deletePost,
} from "../controllers/post.controller.js";

import { authentication } from "../middlewares/auth.middleware.js";

import { upload } from "../utils/multer.js";

const postUploads = upload.fields([
  { name: "previewPix", maxCount: 1 },
  { name: "detailedPix", maxCount: 1 },
]);

const router = express.Router();

router.get("/get-all-posts", getAllPosts);
router.get("/get-user-posts", getUserPosts);

router.post("/post", authentication, postUploads, createPost);
router.put("/post", authentication, updatePost);
router.get("/post", getSinglePost);
router.delete("/post", authentication, deletePost);

export default router;
