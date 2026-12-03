import express from "express";
import dotenv from "dotenv";
import ConnectDB from "./db/index.js";
import userRouter from "./routes/user.routes.js"; // <-- adjust path as needed

dotenv.config({
  path: "./.env",
});

const app = express();

// Parse JSON bodies
app.use(express.json());

// Mount your user router at /api/v1/users
app.use("/api/v1/users", userRouter);

ConnectDB("mongodb://localhost:27017/V")
  .then(() => {
    app.listen(process.env.PORT, () => {
      console.log(`Server is running at http://localhost:${process.env.PORT}`);
    });

    app.get("/", (req, res) => {
      res.send("Server is listening");
    });
  })
  .catch((err) => {
    console.log("Database connection failed:", err);
    throw err;
  });