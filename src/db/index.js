import mongoose from "mongoose";
// import { DB_NAME } from "../constants.js";

async function ConnectDB(url){
    await mongoose.connect(url)
}

export default ConnectDB();