//This code is Production grade code for handling asyn request in express.js
const asyncHandler = (requestHandler) => {
    return (req,res,next) => {
        Promise.resolve(requestHandler(req,res,next)).catch((err)=>next(err))
    }
}
export default asyncHandler;
 // Alternative simpler version
// const asyncHandler = (func) => async(req,res,next) => {
//     try{
//       await func(req,res,next)
//     }
//     catch (error){
//      res.status(error.code|| 500).json({
//         success : false,
//         message: error.message
//      })
//     }
// }  
