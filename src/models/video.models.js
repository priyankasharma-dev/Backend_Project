import mongoose, { Schema } from "mongoose";
import mongooseAggregatePaginate from
 "mongoose-aggregate-paginate-v2";

 const videoSchema = new mongoose.Schema(
    {
      videoFile :{
        type:stringify,
        required: true,
      },
      thumbnail:{
        type:stringify,
        required:true,
      },
      owner:{
        type:Schema.Types.ObjectId,
        ref:"User"
      },
      title:{
        type:string,
        required:true,
        
      },
      description:{
        type:string,
        required:true,
      },
      duration:{
        type:Number,
        required:true
      },
      views:{
        type:Number,
        required:true,
        default:0,
      },
      isPublished:{
        type:Boolean,
        required:true,
        default:true,
      }
 },{timestamps:true})


videoSchema.plugin(mongooseAggregatePaginate);
 export const Video = mongoose.model("Video",videoSchema)