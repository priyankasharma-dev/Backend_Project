import mongoose,{Schema} from "mongoose";
import { timeStamp } from "node:console";
import { channel, subscribe } from "node:diagnostics_channel";


const subscriptionSchema = new Schema({
    subscriber : {
        type: Schema.Types.ObjectId,  // The one who is subscribing---->basically me 
        ref:"User"
    },
    channel:{   
        type: Schema.Types.ObjectId,   // The one who is "subscriber" subscribing-----> chai or code channel
        ref : "User"
    }
},{timeStamps:true})

export const Subscription = mongoose.model("Subscription",subscriptionSchema)