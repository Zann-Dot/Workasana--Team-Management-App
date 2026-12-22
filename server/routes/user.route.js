import express from "express";
import validatePayload from "../middleware/validatePayload.js";
import getHashedPassword from "../middleware/hashPassword.js";
import Users from "../models/Users.js";
import Task from "../models/Task.js";
import validateLoginCredential from "../middleware/loginValidation.js";
import jwt from "jsonwebtoken";
import authenticateToken from "../middleware/authenticateToken.js";
import validateUserByEmail from "../middleware/validateUserByEmail.js";
const userRouter = express.Router();

const PASSWORD_REGEX =
   /^(?=.*[A-Z])(?=.*[a-z])(?=.*[0-9])(?=.*[^A-Za-z0-9]).{8,}$/;
const PASSWORD_ERROR =
   "Password must be at least 8 characters long and include an uppercase letter, a lowercase letter, a number, and a special character.";

userRouter.post("/auth/signup", validatePayload, async (req, res) => {
   try {
      const { email, password } = req.body;
      if (!PASSWORD_REGEX.test(password))
         return res.status(400).json({ error: PASSWORD_ERROR });
      const isUserExist = await Users.findOne({ email });
      if (isUserExist)
         return res.status(400).json({ error: "Email already in-use" });
      const hash = await getHashedPassword(password);
      const user = await Users.create({ ...req.body, password: hash });
      res.json({
         success: true,
         message: "User registered successfully",
         user,
      });
   } catch (error) {
      res.status(500).json({ error: error.message });
   }
});

userRouter.post(
   "/auth/login",
   validatePayload,
   validateUserByEmail,
   async (req, res) => {
      try {
         const JWT_SECRET = process.env.JWT_SECRET;
         const { password } = req.body;
         const user = req.user;
         const getAuth = await validateLoginCredential(password, user.password);
         if (!getAuth.auth)
            return res.status(401).json({ error: getAuth.message });

         const token = jwt.sign(
            { userId: user._id, email: user.email },
            JWT_SECRET,
            { expiresIn: "168h" },
         );

         res.cookie("sessionToken", token, {
            secure: true,
            httpOnly: true,
            sameSite: "none",
            partitioned: true,
            maxAge: 604800000,
         });

         res.cookie("isLoggedIn", "true", {
            secure: true,
            httpOnly: false,
            sameSite: "none",
            partitioned: true,
            maxAge: 604800000,
         });

         res.json({
            success: true,
            message: "Logged in successfully!",
         });
      } catch (error) {
         res.status(500).json({ error: error.message });
      }
   },
);

userRouter.get("/auth/user", authenticateToken, async (req, res) => {
   try {
      const user = await Users.findById(req.user.userId).populate("team");
      res.json(user);
   } catch (error) {
      res.status(500).json({ error: error.message });
   }
});

userRouter.get("/users", async (req, res) => {
   try {
      const users = await Users.find({}).lean();
      if (!users || users.length === 0)
         return res.status(404).json({ error: "Users not found" })
      res.json(users);
   } catch (error) {
      res.status(500).json({ error: error.message });
   }
});

userRouter.put("/auth/user", authenticateToken, async (req, res) => {
   try {
      const { name, email, password, role, team } = req.body;
      const updates = {};

      if (name !== undefined) {
         updates.name = name;
      }

      if (team !== undefined) {
         updates.team = team;
      }

      if (email !== undefined) {
         updates.email = email;
      }

      if (role !== undefined) {
         updates.role = role;
      }

      if (password !== undefined) {
         if (!password) {
            return res.status(400).json({
               success: false,
               error: "Password cannot be empty."
            });
         }
         if (!PASSWORD_REGEX.test(password)) {
            return res.status(400).json({
               success: false,
               error: PASSWORD_ERROR,
            });
         }
         const hash = await getHashedPassword(password);
         if (!hash) {
            return res.status(500).json({
               success: false,
               error: "Internal server error while processing password."
            });
         }
         updates.password = hash;
      }

      if (Object.keys(updates).length === 0) {
         return res.status(400).json({
            success: false,
            error: "Provide at least one field to update (role, name, email, or password)."
         });
      }

      const updatedUser = await Users.findByIdAndUpdate(
         req.user.userId,
         { $set: updates },
         {
            new: true,
            runValidators: true
         }
      ).select("-password");

      if (!updatedUser) {
         return res.status(404).json({
            success: false,
            error: "Cannot update the user."
         });
      }

      return res.status(200).json({
         success: true,
         message: "User updated successfully",
         updatedUser
      });
   } catch (error) {
      if (error?.name === "ValidationError" && error.errors) {
         const errors = Object.fromEntries(
            Object.entries(error.errors).map(([field, detail]) => [field, detail.message])
         );

         return res.status(400).json({
            success: false,
            error: Object.values(errors)[0] || "Validation failed.",
            errors
         });
      }


      if (error?.code === 11000) {
         const field = Object.keys(error.keyPattern || error.keyValue || {})[0] || "field";
         return res.status(409).json({
            success: false,
            error: `A record with that ${field} already exists.`
         });
      }


      if (error?.name === "CastError") {
         return res.status(400).json({
            success: false,
            error: `Invalid ${error.path || "ID"} format.`
         });
      }


      return res.status(500).json({
         success: false,
         error: error.message
      });
   }
})

userRouter.post("/auth/logout", async (req, res) => {
   res.clearCookie("sessionToken", {
      httpOnly: true,
      secure: true,
      sameSite: "none",
      partitioned: true,
      expires: new Date(0)
   });

   res.clearCookie("isLoggedIn", {
      httpOnly: false,
      secure: true,
      sameSite: "none",
      partitioned: true,
      expires: new Date(0)
   });

   res.status(200).json({
      success: true,
      message: "Logged out successfully!",
   });
})

userRouter.put(
   "/auth/reset-password",
   validatePayload,
   validateUserByEmail,
   async (req, res) => {
      try {
         const { email, password } = req.body;
         if (!PASSWORD_REGEX.test(password))
            return res.status(400).json({ error: PASSWORD_ERROR });
         const hash = await getHashedPassword(password);
         if (!hash)
            return res
               .status(500)
               .json({ error: "Internal server error while processing password." });

         const result = await Users.updateOne(
            { email },
            { $set: { password: hash } },
            { runValidators: true },
         );
         res.json({
            success: true,
            message: "password updated successfully",
            modifiedCount: result.modifiedCount,
         });
      } catch (error) {
         res.status(500).json({ error: error.message });
      }
   },
);

userRouter.post(
   "/auth/validate-user",
   validatePayload,
   validateUserByEmail,
   async (req, res) => {
      res.json({ success: true });
   },
);

userRouter.get("/users/projects/:projectId", async (req, res) => {
   try {
      const { projectId } = req.params;
      const ownerIds = await Task.distinct("owners", { project: projectId });
      const users = await Users.find({ _id: { $in: ownerIds } })
         .select("-password")
         .lean();
      res.json(users);
   } catch (error) {
      res.status(500).json({ error: error.message });
   }
});

userRouter.get("/users/teams/:teamId", async (req, res) => {
   try {
      const { teamId } = req.params;
      const users = await Users.find({ team: teamId })
         .select("-password")
         .lean()
      if (!users)
         return res.status(404).json({ error: "No users found" })
      res.json(users);
   } catch (error) {
      res.status(500).json({ error: error.message });
   }
});

export default userRouter;
