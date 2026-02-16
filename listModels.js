import dotenv from "dotenv";
import { GoogleGenerativeAI } from "@google/generative-ai";

dotenv.config();

async function listModels() {
  try {
    const genAI = new GoogleGenerativeAI(process.env.GOOGLE_GENERATIVE_AI_API_KEY);
    const result = await genAI.listModels();
    console.log("\n🔎 Available Models for your account:\n");
    result.models.forEach(m => console.log(m.name));
  } catch (err) {
    console.error("Error listing models:", err.message);
  }
}

listModels();
