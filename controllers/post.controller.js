import { postModel } from "../models/post.model.js";
import { userModel } from "../models/user.model.js";
import jwt from "jsonwebtoken";

import { cloudinary } from "../utils/cloudinary.js";
import fs from "fs/promises";

// CREATE POST
const createPost = async (req, res) => {
  const body = req.body;
  const file = req.files;
  console.log(body);
  const { id } = req.user;

  console.log(req.user);

  try {
    const previewPixResponse = await cloudinary.uploader.upload(
      file["previewPix"][0].path
    );
    const detailedPixResponse = await cloudinary.uploader.upload(
      file["detailedPix"][0].path
    );

    console.log(previewPixResponse.secure_url);
    console.log(detailedPixResponse.secure_url);

    body["previewPix"] = previewPixResponse.secure_url;
    body["detailedPix"] = detailedPixResponse.secure_url;

    console.log(body);

    const newPost = new postModel({
      creator: id,
      ...body,
    });
    const savedPost = await newPost.save();

    await userModel.findByIdAndUpdate(
      id,
      { $push: { posts: savedPost.id } },
      { new: true }
    );
    await fs.unlink(file["previewPix"][0].path);
    await fs.unlink(file["detailedPix"][0].path);

    return res.send("post created successfully!");
  } catch (error) {
    await fs.unlink(file["previewPix"][0].path);
    await fs.unlink(file["detailedPix"][0].path);
    console.log(error.message);

    res.status(500).json({ message: "Error creating post", error });
  }
};

const deletePost = async (req, res) => {
  const { postId } = req.query;
  const { id, admin } = req.user;
  console.log(req.user);

  const post = await postModel.findById(postId);
  if (!post) {
    return res.send("Post does not exist");
  }

  if (id != post.creator && !admin) {
    return res.send("this post does not belong to you");
  }

  try {
    await postModel.findByIdAndDelete(postId);
    res.send("Post deleted successfully!");
  } catch (error) {
    res.status(500).json({ message: "Error deleting post", error });
  }
};

const getUserPosts = async (req, res) => {
  const { userId } = req.query;

  if (!userId) {
    return res.send("user does not exist");
  }

  try {
    const posts = await postModel.find({ creator: userId });
    return res.json(posts);
  } catch (error) {
    return res.json(error);
  }
};

const getSinglePost = async (req, res) => {
  const { postId } = req.query;

  const post = await postModel.findById(postId).populate("creator");
  if (!post) {
    return res.send("Post does not exist");
  }

  try {
    res.json({ message: "Post retrieved successfully!", post });
  } catch (error) {
    res.status(500).json({ message: "Error retrieving post", error });
  }
};

const getAllPosts = async (req, res) => {
  try {
    const posts = await postModel.find().sort({ createdAt: -1 });
    res.status(200).json(posts);
  } catch (error) {
    res.status(500).json({ message: "Error fetching posts", error });
  }
};

const updatePost = async (req, res) => {
  const { userId } = req.query;
  const { postId, ...updatedData } = req.body;

  try {
    const post = await postModel.findById(postId);
    if (!post) return res.status(404).json({ message: "Post not found" });

    if (post.creator != userId) {
      return res
        .status(403)
        .json({ message: "You are not authorized to update this post" });
    }

    const updatedPost = await postModel.findByIdAndUpdate(postId, updatedData, {
      new: true,
    });
    res
      .status(200)
      .json({ message: "Post updated successfully", post: updatedPost });
  } catch (error) {
    res.status(500).json({ message: "Error updating post", error });
  }
};

export {
  createPost,
  getUserPosts,
  getSinglePost,
  getAllPosts,
  updatePost,
  deletePost,
};
