import { userModel } from "../models/user.model.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import fs from "fs/promises";

import { cloudinary } from "../utils/cloudinary.js";
import { response } from "express";

const createUser = async (req, res, next) => {
  const { email, password, ...others } = req.body;

  if (!email || !password) {
    const error = new Error("provide the necessary field");
    error.status = 400;
    next(error);
  }

  try {
    const newUser = new userModel({
      email,
      password,
      ...others,
    });
    const savedUser = await newUser.save();
    return res.json(savedUser);
  } catch (error) {
    error.status = 504;
    return next(error);
  }
};

const getUser = async (req, res) => {
  const { id } = req.user;
  const allUsers = await userModel
    .findById(id)
    .populate("kyc")
    .populate("posts")
    .populate("books");
  return res.json(allUsers);
};

const updateUser = async (req, res) => {
  const { id } = req.query;
  const payload = req.body;
  const updatedUser = await userModel.findByIdAndUpdate(
    id,
    { ...payload },
    { new: true }
  );
  return res.json(updatedUser);
};

const deleteUser = async (req, res) => {
  const { id } = req.query;
  const deletedUser = await userModel.findByIdAndDelete(id);
  return res.send(deletedUser);
};

const loginUser = async (req, res) => {
  const { email, password } = req.body;
  const user = await userModel.findOne({ email });
  if (!user) {
    return res.send("This account does not exist, create account!");
  }
  const isValid = bcrypt.compareSync(password, user.password);
  if (!isValid) {
    return res.send("Invalid password!");
  }

  const token = jwt.sign(
    { id: user.id, admin: user.admin },
    process.env.JWT_SECRET,
    {
      expiresIn: "2hr",
    }
  );
  console.log(token);
  res.cookie("token", token, {
    maxAge: 1000 * 60 * 60,
    secure: true,
    httpOnly: true,
  });

  return res.json({ message: "this was successful" });
};

const getAllUser = async (req, res) => {
  try {
    const users = await userModel.aggregate([
      {
        $match: {
          gender: "Male",
          age: { $gt: 30 },
        },
      },
      {
        $limit: 3,
      },
      {
        $project: {
          name: 1,
          _id: 0,
          email: 1,
          age: 1,
        },
      },
      {
        $sort: {
          age: -1,
        },
      },
    ]);

    return res.json(users);
  } catch (error) {
    return res.send("Something went wrong");
  }
};

const addManyUser = async (req, res) => {
  const manyUser = [
    {
      name: "april2-test1",
      email: "april2test1@gmail.com",
      password: "2222",
      gender: "Female",
      married: true,
      age: 43,
      hobbies: ["reading", "traveling"],
    },
    {
      name: "april2-test2",
      email: "april2test2@gmail.com",
      password: "2222",
      gender: "Female",
      married: true,
      age: 43,
      hobbies: ["reading", "traveling"],
    },
    {
      name: "april2-test3",
      email: "april2test3@gmail.com",
      password: "2222",
      gender: "Female",
      married: true,
      age: 43,
      hobbies: ["reading", "traveling"],
    },
  ];
  const insertedUser = await userModel.insertMany(manyUser);
  res.send("users added successfully");
};

// upload single file field
const singleFile = async (req, res, next) => {
  try {
    const response = await cloudinary.uploader.upload(req.file.path);

    console.log(response);
    await fs.unlink(req.file.path);
    return res.send("successful");
  } catch (error) {
    await fs.unlink(req.file.path);
    next(error);
  }
};

// uploading array files
const arrayFile = async (req, res) => {
  const file = req.files;
  console.log(file);
  const uploadedPix = [];
  console.log(uploadedPix);
  for (const x of file) {
    const response = await cloudinary.uploader.upload(x.path);
    uploadedPix.push(response.secure_url);
    await fs.unlink(x.path);
  }
  console.log(uploadedPix);
  return res.send("successful");
};

// uploading multiple files
const multipleFile = async (req, res) => {
  console.log(req.files);
  console.log(req.body);
  return res.send("successful");
};

export {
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
};
