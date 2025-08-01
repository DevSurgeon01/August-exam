import express from "express";

import { upload } from "../utils/multer.js";

const moreField = upload.fields([
  { name: "previewPix", maxCount: 1 },
  { name: "detailPix", maxCount: 1 },
  { name: "video", maxCount: 1 },
]);

const route = express.Router();

import {
  getUser,
  createUser,
  updateUser,
  deleteUser,
  loginUser,
  getAllUser,
  addManyUser,
  singleFile,
  arrayFile,
  multipleFile,
} from "../controllers/user.controller.js";

route.get("/blog", getUser);

route.post("/blog", createUser);

route.put("/blog", updateUser);

route.delete("/blog", deleteUser);

route.post("/user-login", loginUser);

route.get("/all-users", getAllUser);

route.post("/multi", addManyUser);

route.post("/single", upload.single("dp"), singleFile);
route.post("/arrays", upload.array("dp", 3), arrayFile);
route.post("/multiples", moreField, multipleFile);

export default route;
