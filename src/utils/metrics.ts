import { BaseCallbackHandler } from "@langchain/core/callbacks/base";
import { Serialized } from "@langchain/core/load/serializable";
import { LLMResult } from "@langchain/core/outputs";

export class MetricsCallbackHandler extends BaseCallbackHandler {
  name = "MetricsCallbackHandler";

  private startTime: number = 0;

  async handleLLMStart(
    llm: Serialized,
    prompts: string[],
    runId: string,
    parentRunId?: string,
    extraParams?: Record<string, unknown>,
    tags?: string[],
    metadata?: Record<string, unknown>
  ): Promise<void> {
    this.startTime = Date.now();
    console.log(`[Metrics] Starting LLM call... Provider: ${metadata?.provider || 'unknown'}`);
  }

  async handleLLMEnd(output: LLMResult, runId: string): Promise<void> {
    const duration = Date.now() - this.startTime;
    const tokens = output.generations.flat().reduce((acc, gen) => {
      // Approximate token usage if not provided directly
      // LangChain usually provides usage in llmOutput
      return acc + (gen.text.length / 4); 
    }, 0);
    
    // Check for actual usage stats if available
    const usage = output.llmOutput?.tokenUsage || {};
    const totalTokens = usage.totalTokens || Math.ceil(tokens);

    console.log(`[Metrics] LLM call finished. Duration: ${duration}ms. Total Tokens: ${totalTokens}`);
  }

  async handleLLMError(err: any, runId: string): Promise<void> {
    const duration = Date.now() - this.startTime;
    console.error(`[Metrics] LLM call failed after ${duration}ms. Error: ${err.message}`);
  }
}
