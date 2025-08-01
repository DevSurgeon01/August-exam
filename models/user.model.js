import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
    },
    gender: {
      type: String,
      required: true,
      enum: ["Male", "Female"],
    },
    admin: {
      type: Boolean,
      default: false,
    },
    hobbies: {
      type: [String],
    },
    password: {
      type: String,
      required: true,
    },
    married: Boolean,
    age: Number,
    posts: [{ type: mongoose.Types.ObjectId, ref: "Post" }],
  },
  { timestamps: true }
);

userSchema.pre("save", function (next) {
  const hashedPassword = bcrypt.hashSync(this.password, 10);
  this.password = hashedPassword;
  next();
});

userSchema.pre("validate", function (next) {
  console.log("something happened2");
  next();
});

userSchema.post("save", function (doc, next) {
  console.log(doc);
  console.log("send email to the user");
  next();
});

userSchema.pre("insertMany", function (next) {
  console.log("inserted many document!!");
  next();
});

userSchema.post("insertMany", function (doc, next) {
  console.log(doc);
  next();
});

userSchema.pre("findOne", function () {
  console.log("finding one user");
});

userSchema.pre("find", function () {
  console.log("getting all the users");
});

userSchema.pre("aggregate", function () {
  console.log("aggregation happened here!");
});

const userModel = mongoose.model("User", userSchema);

export { userModel };
