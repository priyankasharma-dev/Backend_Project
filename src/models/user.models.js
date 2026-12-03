import mongoose, { Schema } from "mongoose";
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";

const userSchema = new Schema(
    {
        watchHistory: [{
            type: Schema.Types.ObjectId,
            ref: "Video"
        }],
        username: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true,
            index: true,
        },
        email: {
            type: String,
            required: true,
            lowercase: true,
            unique: true,
            trim: true,
        },
        password: {
            type: String,
            required: [true, "Password is required"],
            // lowercase: true,   // <-- REMOVED – passwords must not be lowercased
        },
        fullName: {
            type: String,
            required: true,
            trim: true,
            index: true,
        },
        avatar: {
            type: String,  // Cloudinary URL
            required: true,
        },
        coverImage: {
            type: String,
        },
        refreshToken: {
            type: String,
        }
    },
    { timestamps: true }
);

userSchema.pre("save", async function () {
    // Only run if password is modified
    if (!this.isModified("password")) return;

    try {
        // Hash the password
        this.password = await bcrypt.hash(this.password, 10);
    } catch (error) {
        // Throw error – Mongoose will reject the save
        throw error;
    }
});

// Method to check password
userSchema.methods.isPasswordCorrect = async function (password) {
    return await bcrypt.compare(password, this.password);
};

// Generate Access Token
userSchema.methods.generateAccessToken = function () {
    return jwt.sign(
        {
            _id: this._id,
            username: this.username,
            email: this.email,
            fullName: this.fullName
        },
        process.env.ACCESS_TOKEN_SECRET,
        { expiresIn: process.env.ACCESS_TOKEN_EXPIRY }
    );
};

// Generate Refresh Token
userSchema.methods.generateRefreshToken = function () {
    return jwt.sign(
        { _id: this._id },
        process.env.REFRESH_TOKEN_SECRET,
        { expiresIn: process.env.REFRESH_TOKEN_EXPIRY }
    );
};

export const User = mongoose.model("User", userSchema);