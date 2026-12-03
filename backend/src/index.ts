import express, { Application } from "express";
import dotenv from "dotenv";
import cors from "cors";
import swaggerUi from "swagger-ui-express";
import swaggerDocument from "./swagger/swagger.json";
import { connectDB } from "./config/database";
import rootRouter from "./routers";
import { globalErrorHandler } from "./middlewares/globalErrorHandelers"; 
import { swaggerCustomOptions } from "./config/swaggerConfig";
import path from "path";

dotenv.config();

const app: Application = express();
const PORT = process.env.PORT || 3000;

const corsOptions = {
  origin: [
    "http://localhost:5173",
    "http://localhost:9000",
  ],
  methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
};

app.use(cors(corsOptions));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));


// Swagger UI
app.use(
  "/swagger",
  express.static("src/swagger")
);
app.use(
  "/docs-swagger",
  swaggerUi.serve,
  swaggerUi.setup(swaggerDocument, swaggerCustomOptions)
);

app.use(
  "/uploads",
  express.static(path.join(process.cwd(), "public", "uploads"))
);

app.use("/api", rootRouter);
app.use(globalErrorHandler);

const startServer = async () => {
  try {
    await connectDB();
    app.listen(PORT, () => {
      console.log(`🚀 Server running on http://localhost:${PORT}`);
      console.log(`📚 Swagger: http://localhost:${PORT}/docs-swagger`);
    });
  } catch (error) {
    console.error("❌ Failed to start server:", error);
    process.exit(1);
  }
};

startServer();