import express from "express";
import jwt from "jsonwebtoken";
import Joi from "joi";
import cfg from "../config.js";
import { badRequest, unauthorized } from "../errors.js";

const router = express.Router();

const schema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().min(4).required(),
});

router.post("/login", (req, res, next) => {
  const { error, value } = schema.validate(req.body);
  if (error) return next(badRequest("Invalid payload", error.details));

  const { email, password } = value;
  if (email !== cfg.demoUser.email || password !== cfg.demoUser.password) {
    return next(unauthorized("Invalid credentials"));
  }

  const token = jwt.sign({ sub: email, role: "user" }, cfg.jwtSecret, { expiresIn: "8h" });
  res.json({ access_token: token, user: { email, role: "user" } });
});

export default router;
