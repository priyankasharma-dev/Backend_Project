import express from 'express';
import cookieParser from 'cookie-parser';
import cors from 'cors';

const app = express();

app.use(cors({
    credentials: true,
    origin: process.env.CORS_ORIGIN
}))

//This is for limiting the json data size to 20kb 
app.use(express.json({limit:"20kb"}))
//This is for url encoded data 
app.use(express.urlencoded({extended:true, limit:"20kb"}))
app.use(express.static('public'))
app.use(cookieParser());


//Routes for register
import userRouter from "./routes/user.routes.js"

app.use("./api/v1/users",userRouter);



export { app };


