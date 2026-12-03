import { loginUser, logoutUser, registerUser, refreshAccessToken,changeCurrentUserPassword,
    getCurrentUser,
    updateAccountDetails,
    updateAvatarImage,
    updateCoverImage,
    getUserChannelProfile } from "../controllers/user.controller.js";
import { Router } from "express";
import { uploadMulter } from "../middlewares/multer.middleware.js";
import { verifyJWT } from "../middlewares/auth.middleware.js";

const router = Router()


router.route("/register").post(
    uploadMulter.fields([
        {name:"avatar",maxCount:1},
        {name:"coverImage",maxCount:1}
    ]),
    registerUser)

router.route("/login").post(loginUser)
//secured route
router.route("/logout").post(verifyJWT,logoutUser)
router.route("/refresh-token").post(refreshAccessToken)
router.route("/change-password").post(verifyJWT,changeCurrentUserPassword)
router.route("/user-details").get(verifyJWT,getCurrentUser)
router.route("/update-user").patch(verifyJWT,updateAccountDetails)
router.route("/avatar").patch(verifyJWT,uploadMulter.single("avatar"),updateAvatarImage)
router.route("/cover-image" ).patch(verifyJWT,uploadMulter.single("coverImage"),updateCoverImage)
router.route("/c/:username").get(verifyJWT,getUserChannelProfile)

export default router