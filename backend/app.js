import express from "express";
import cors from "cors";
import "./src/config/passport.js";

//routers
import authRouter from "./src/routes/auth.route.js";
import userRouter from "./src/routes/user.route.js";
import messageRouter from "./src/routes/message.route.js";
import friendRouter from "./src/routes/friend.route.js";

//middleware
import notFoundHandler from "./src/middlewares/notFoundHandler.js";
import errorHandler from "./src/middlewares/errorHandler.js";

const app = express();
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.set("trust proxy", 1); //for deployment

//cors config
const corsOptions = {
  origin: [process.env.VIEW_CLIENT_URL].filter(Boolean), // filter boolean in case missing either url
  methods: ["GET", "POST", "PATCH", "DELETE"],
};
app.use(cors(corsOptions));

//routes
app.use("/api/auth", authRouter);
app.use("/api/users", userRouter);
app.use("/api/messages", messageRouter);
app.use("/api/friends", friendRouter);

//404 route
app.use(notFoundHandler);

//error route
app.use(errorHandler);

export default app;
