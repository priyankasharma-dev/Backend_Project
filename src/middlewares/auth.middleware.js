import asyncHandler from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import jwt from "jsonwebtoken"
import { User } from "../models/user.models.js";

export const verifyJWT = asyncHandler(async(req,res,next)=>{
  try {
    const token = req.cookies?.accessToken || req.header
    ("authorization")?.replace("bearer ","")
 
    if(!token){
     throw new ApiError("Unauthorized access , token is missing",401)
 }
 
   const decodedToken = jwt.verify(token,process.env.ACCESS_TOKEN_SECRET)
 
   const user = await User.findBynId(decodedToken?._id)
   .select("-password -refreshToken")
   
   if(!user){
    throw new ApiError("Invalid Access token",401)
   }
 
   req.user = user;
   next()
  } catch (error) {
   throw new ApiError(error?.message || "Invalid Access token",401)
  }

})

