import { ApiError } from "../utils/ApiError.js";
import asyncHandler from "../utils/asyncHandler.js";
import { User } from "../models/user.models.js"
import { uploadOnCloudinary } from "../utils/cloudinary.js"
import { ApiResponse } from "../utils/ApiResponse.js";
import jwt from "jsonwebtoken"
import { Aggregate } from "mongoose";

const generateAccessTokenAndRefreshTokens = async (userId) => {
    try {
        const user = await User.findById(userId)
        const accessToken = user.generateAccessToken()
        const refreshToken = user.generateRefreshToken()

        //    added refresh token to user object    
        user.refreshToken = refreshToken
        await user.save({ validateBeforeSave: false })
        return { accessToken, refreshToken }
    } catch (error) {
        throw new ApiError("Something went wrong while generating Access and Refresh Tokens", 500)
    }

}
const registerUser = asyncHandler(async (req, res) => {
    // STEPS TO REGISTER USER:
    // Get user details from frontend
    // validations - not empty
    // check if user already exists : Email, Username
    // checks for avatar and images
    // upload to cloudinary,avatar
    // create user object - data entry in db
    // remove password and refreash token from response
    // checks for user creation successfully
    // return response
    const { fullName, username, email, password } = req.body;
    console.log("Email:", email)

    //Validations 
    if (fullName === "") {
        throw new ApiError("Fullname is required", 400)
    }
    if (username === "") {
        throw new ApiError("username is required", 400)
    }
    if (email === "") {
        throw new ApiError("email is required", 400)
    }
    if (password === "") {
        throw new ApiError("password is required", 400)
    }

    //Already Exists or not 
    const existedUser = await User.findOne({
        $or: [{ username }, { email }]
    })

    if (existedUser) {
        throw new ApiError("User is already exists", 409)
    }

    console.log("📁 req.files received:", req.files ? Object.keys(req.files) : "NONE");
    
    const avatarLocalPath = req.files?.avatar[0]?.path || null;
    console.log("🖼️  Avatar local path:", avatarLocalPath);
    
    let coverImageLocalPath;
    if (req.files && Array.isArray(req.files.coverImage) && req.files.coverImage.length > 0) {
        coverImageLocalPath = req.files.coverImage[0].path;
    } else {
        coverImageLocalPath = null;
    }
    console.log("📸 Cover local path:", coverImageLocalPath);

    if (!avatarLocalPath) {
        throw new ApiError("avatar file is required", 400)
    }

    console.log("⬆️  Starting Cloudinary upload...");
    const avatar = await uploadOnCloudinary(avatarLocalPath);
    console.log("✅ Avatar response:", avatar ? "Success" : "FAILED - NULL");
    const coverImage = await uploadOnCloudinary(coverImageLocalPath)

    if (!avatar) {
        throw new ApiError("Avatar is not uploaded on cloudinary", 400)
    }

    // Data entry in DB
    const user = await User.create({
        fullName,
        avatar: avatar.url,
        //CoverImage is not required that why we dont take it as required
        coverImage: coverImage?.url || "",
        email,
        password,
        username: username?.toLowerCase()
    })

    //This creates user's id,  if it find then user is created and also 
    // we remove password and refreshToken
    const createdUser = await User.findById(user._id).select(
        "-password -refreshToken"
    )
    if (!createdUser) {
        throw new ApiError("Something went wrong while registering an user", 500)
    }

    return res.status(201).json(
        new ApiResponse(200,createdUser, "User is registered successfully")
    )


})

const loginUser = asyncHandler(async (req, res) => {
    //body se req lena
    //username and email
    //find the user
    //check for password
    //and provide access and refresh token to client/user
    //send secure cookies
    const { username, password, email } = req.body;

    if (!(username || email)) {
        throw new ApiError("Username or email is required", 400)
    }

    const user = await User.findById({
        $or: [{ email }, { username }]
    })

    if (!user) {
        throw new ApiError("User does not exist", 400)
    }

    const isPasswordValid = await user.isPasswordCorrect(password)

    if (!isPasswordValid) {
        throw new ApiError("Invalid password credentials ", 400)
    }

    const { refreshToken, accessToken } = await generateAccessTokenAndRefreshTokens(user._id)

    const loggedInUser = await User.findById(user._id).
        select("-password -refreshToken")


    // Options are given to secure the cookies because we dont have to let modified the tokens by client
    //  it should be only modified by the server itself
    const options = {
        httpOnly: true,
        secure: true
    }

    return res
        .status(200)
        .cookie("accessToken", accessToken, options)
        .cookie("refreshToken", refreshToken, options)
        .json(
            new ApiResponse(
                200,
                { user: loggedInUser, accessToken, accessToken },
                "user logged in successfully"
            ))

})

const logoutUser = asyncHandler(async (req, res) => {
    await User.findByIdAndUpdate(
        req.user._id,
        {
            $set: {
                refreshToken: undefined
            }
        },
        {
            new: true
        }
    )
    const options = {
        httpOnly: true,
        secure: true
    }
    return res.status(200)
        .clearCookie("accessToken", options)
        .clearCookie("refreshToken", options)
        .json(new ApiResponse(200, {}, "user logged out"))
})

const refreshAccessToken = asyncHandler(async (req, res) => {
    const incomingRefreshToken = req.cookies.refreshToken || req.body.refreshToken

    if (!incomingRefreshToken) {
        throw new ApiError("Unauthorised request", 401)
    }
    const decodedIncomingRefreshToken = jwt.verify(incomingRefreshToken, process.env.REFRESH_TOKEN_SECRET)

    if (!decodedIncomingRefreshToken) {
        throw new ApiError("Unauthorised refresh token", 401)
    }

    const user = await User.findById(decodedIncomingRefreshToken?._id)

    if (!user) {
        throw new ApiError("Invalid refresh token", 401)
    }

    if (decodedIncomingRefreshToken !== user?.refreshToken) {
        throw new ApiError("Expired refresh token")
    }

    const { accessToken, refreshToken } = await generateAccessTokenAndRefreshTokens(user._id)

    const options = {
        httpOnly: true,
        secure: true
    }

    return res
        .status(200)
        .cookie("accessToken", accessToken, options)
        .cookie("refreshToken", refreshToken, options)
        .json(
            new ApiResponse(201, { refreshToken, accessToken }, "Access Token refreshed Successfully")
        )

})

const changeCurrentUserPassword = asyncHandler(async (req, res) => {
    const { oldPassword, newPassword, confPassword } = req.body

    if (!(newPassword === confPassword)) {
        throw new ApiError("New password is not same as the confirm password", 401)
    }

    const user = await User.findById(req.user?._id)
    const isPasswordCorrect = await isPasswordCorrect(oldPassword)

    if (!isPasswordCorrect) {
        throw new ApiError("invalid password", 400)
    }

    user.password = newPassword

    await user.save({ validateBeforeSave: false })

    return res
        .status(200)
        .json(
            new ApiResponse(200, {}, "password changed successfully")
        )
})

const getCurrentUser = asyncHandler(async (req, res) => {
    return res
        .status(200)
        .json(
            new ApiResponse( 200, req.user, "Current user fetched successfully"))
})

const updateAccountDetails = asyncHandler(async (req, res) => {
    const { fullName, email } = req.body

    if (!fullName && !email) {
        throw new ApiError("All fields are required", 400)
    }

    const user = await User.findByIdAndUpdate(
        req.user?._id,
        {
            $set: {
                fullName,
                email
            }
        },
        {
            next: true
        }).select("-password")

        return res
        .status(200)
        .json(
            new ApiResponse(200,user,"Account Details updated")
        )
})

const updateAvatarImage = asyncHandler(async(req,res)=>{
    const avatarLocalPath = req.file?.path
    
     if(!avatarLocalPath){
        throw new ApiError("Avatar path is not found",400)
    }
    const avatar = await uploadOnCloudinary(avatarLocalPath)

    if(!avatar.url){
        throw new ApiError("Avatar is not uploaded on cloudinary",400)
    }
    const user = await User.findByIdAndUpdate(
        req.user?._id,
        {
            $set:{
                avatar:avatar.url
            }
        },
        {
            new:true}
    ).select("-password")
    return res
    .status(200)
    .json(
        new ApiResponse(200,user,"Avatar updated successfully")
    )
})

const updateCoverImage = asyncHandler(async(req,res)=>{
    const coverImageLocalPath = req.file?.path

    const coverImage = await uploadOnCloudinary(coverImageLocalPath)

    if(!coverImage){
        throw new ApiError("cover image is not uploaded on cloudinary",400)
    }
    const user = await User.findByIdAndUpdate(
        req.user?._id,
        {
            $set:{
                coverImage : coverImage.url
            }
        },
        {
            new:true}
    ).select("-password")
    
    return res
    .status(200)
    .json(
        new ApiResponse(200,user,"Cover image updated successfully")
    )
})

// Aggregate pipelines are the operations perform at each stage in the
// input document 

const getUserChannelProfile = asyncHandler(async(req,res) =>{
    //get username from the url
    const {username} = req.params

    if (!username?.trim()) {
        throw new ApiError("Username is missing",400)
    }

    const channel = await User.aggregate([
        {
             $match:{
                username: username?.toLowerCase()
             }
        },
        {
            $lookup:{
                from:"subscriptions",
                localField:"_id",
                foreignField: "channel",
                as:"subscribers"
            }
        },
        {
            $lookup:{
                from: "subscriptions",
                localField: "_id",
                foreignFieldL: "subscriber",
                as: "subscribedTo"
            }
        },
        {
            $addFields:{
                subscriberCount:{
                    $size: "$subscribers"
                },
                channelSubscribedToCount:{
                    $size: "$subscribedTo"
                },
                isSubscribed:{
                    $cond: {
                        if:{$in:[req.user?._id,"$subscribers.subscriber"]},
                        then:true,
                        else:false
                    }
                }
            }
        },
        //For the clear response we use project stage to show only the required fields in the response
        {
            $project: {
                fullName:1,
                email: 1,
                username:1,
                subscriberCount:1,
                channelSubscribedToCount:1,
                isSubscribed:1,
                avatar:1,
                coverImage:1,
            }
        }
    ])

    if (!channel?.length) {
        throw new ApiError("Channel does not exist",404)
    }

    return res
    .status(200)
    .json(
        new ApiResponse(200,channel[0],"channel detail of user fetched successfully")
    )
})

export {
    registerUser,
    loginUser,
    logoutUser,
    refreshAccessToken,
    changeCurrentUserPassword,
    getCurrentUser,
    updateAccountDetails,
    updateAvatarImage,
    updateCoverImage,
    getUserChannelProfile
};