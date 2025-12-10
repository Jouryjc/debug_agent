import dotenv from 'dotenv';
import { z } from 'zod';

// Load .env file
dotenv.config();

const ConfigSchema = z.object({
  // AI Provider Configuration
  AI_PROVIDER: z.enum(["zenmux", "openai"]).default("zenmux"),
  
  // ZenMux
  ZENMUX_API_KEY: z.string().optional(),
  ZENMUX_BASE_URL: z.string().default("https://zenmux.ai/api/v1"),
  
  // OpenAI
  OPENAI_API_KEY: z.string().optional(),
  OPENAI_BASE_URL: z.string().optional(),

  // Common Model Settings
  MODEL_NAME: z.string().default("gpt-4o"),
  MODEL_TEMPERATURE: z.coerce.number().default(0),

  // Grafana
  GRAFANA_URL: z.string().url().default("http://localhost:3000"),
  GRAFANA_API_KEY: z.string().optional(),
  
  // SkyWalking
  SKYWALKING_URL: z.string().url().default("http://localhost:12800/graphql"),
  
  // SSH Defaults
  SSH_HOST: z.string().optional(),
  SSH_PORT: z.coerce.number().default(22),
  SSH_USERNAME: z.string().optional(),
  SSH_PASSWORD: z.string().optional(),
  SSH_PRIVATE_KEY_PATH: z.string().optional(),
});

export type Config = z.infer<typeof ConfigSchema>;

let config: Config;

try {
  // Allow partial config for tests by using safeParse or mocking process.env before import in tests
  // But for simplicity in this MVP, let's just parse process.env
  // For tests, we might need to mock this file or set env vars in jest setup.
  config = ConfigSchema.parse(process.env);
} catch (error) {
    if (process.env.NODE_ENV === 'test') {
        // Fallback for tests if env vars are missing
        config = {
            ZENMUX_API_KEY: "test",
            AI_PROVIDER: "zenmux",
            ZENMUX_BASE_URL: "https://zenmux.ai/api/v1",
            MODEL_NAME: "gpt-4o",
            MODEL_TEMPERATURE: 0,
            GRAFANA_URL: "http://localhost:3000",
            SKYWALKING_URL: "http://localhost:12800/graphql",
            SSH_PORT: 22
        };
    } else {
        if (error instanceof z.ZodError) {
            console.error("Configuration validation failed:", JSON.stringify((error as any).errors, null, 2));
            process.exit(1);
        }
        throw error;
    }
}

export default config;
