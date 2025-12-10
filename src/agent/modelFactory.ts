import { ChatOpenAI } from "@langchain/openai";
import config from "../config/config.js";
import { MetricsCallbackHandler } from "../utils/metrics.js";

export class AIModelFactory {
  static createModel() {
    const metricsHandler = new MetricsCallbackHandler();
    
    // Common configuration
    const commonConfig = {
      modelName: config.MODEL_NAME,
      temperature: config.MODEL_TEMPERATURE,
      callbacks: [metricsHandler],
      maxRetries: 3, // Built-in retry mechanism
      timeout: 30000, // 30s timeout
    };

    switch (config.AI_PROVIDER) {
      case "zenmux":
        if (!config.ZENMUX_API_KEY) {
            throw new Error("ZENMUX_API_KEY is required for ZenMux provider");
        }
        return new ChatOpenAI({
          ...commonConfig,
          configuration: {
            baseURL: config.ZENMUX_BASE_URL,
            apiKey: config.ZENMUX_API_KEY,
          },
        });

      case "openai":
        if (!config.OPENAI_API_KEY) {
            throw new Error("OPENAI_API_KEY is required for OpenAI provider");
        }
        return new ChatOpenAI({
          ...commonConfig,
          configuration: {
            baseURL: config.OPENAI_BASE_URL, // Optional: for proxies
            apiKey: config.OPENAI_API_KEY,
          },
        });

      default:
        throw new Error(`Unsupported AI Provider: ${config.AI_PROVIDER}`);
    }
  }
}
