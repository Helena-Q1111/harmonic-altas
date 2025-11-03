import bcrypt from "bcryptjs";
import mongoose from "mongoose";
const User = mongoose.model("User");

export const register = async (username, password) => {
  if (username.length < 2)
    throw { message: "USERNAME TOO SHORT" };
  if (password.length < 4)
    throw { message: "PASSWORD TOO SHORT" };

  const existing = await User.findOne({ username });
  if (existing) throw { message: "USERNAME ALREADY EXISTS" };

  const hash = bcrypt.hashSync(password, 10);
  const user = new User({ username, password: hash });
  await user.save();
  return user;
};

export const login = async (username, password) => {
  const user = await User.findOne({ username });
  if (!user) throw { message: "USER NOT FOUND" };

  const match = bcrypt.compareSync(password, user.password);
  if (!match) throw { message: "PASSWORDS DO NOT MATCH" };

  return user;
};

export const startSession = (req, user) =>
  new Promise((fulfill, reject) => {
    req.session.regenerate((err) => {
      if (err) reject(err);
      else {
        req.session.user = user;
        fulfill(user);
      }
    });
  });

export const endSession = (req) =>
  new Promise((fulfill, reject) => {
    req.session.destroy((err) => (err ? reject(err) : fulfill()));
  });
