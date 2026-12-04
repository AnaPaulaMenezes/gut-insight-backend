import 'dotenv/config';
import express from "express";
import { buildRoutes } from "./routes.js";
import { setupSwagger } from "./swagger.js";
import cors from "cors";
import { connectToDatabase } from "./infra/database/mongo.connection.js";
import { errorHandlingMiddleware } from './interface/middleware/error-handling.js';
import { createVerifyToken } from './auth/api-token.js';

const PORT = Number(process.env.PORT) || 3000;
const app = express();

async function bootstrap() {
    if (process.env.ENABLE_SWAGGER === "true") {
      setupSwagger(app);
  }

  app.use(createVerifyToken(process.env.API_TOKEN));
  app.use(cors()); // allow requests from anywhere (for testing)
  app.use(express.json());
  app.use(buildRoutes());
  app.use(errorHandlingMiddleware);
  await connectToDatabase();


  app.listen(PORT, "0.0.0.0", () => {
    console.log(`🚀 MyGutTrack API running on port ${PORT}`);
    console.log(`📄 Swagger docs available at http://localhost:${PORT}/docs`);
  });
}

bootstrap().catch((error) => {
  console.error("Failed to start the server:", error.message);
  process.exit(1);
});
