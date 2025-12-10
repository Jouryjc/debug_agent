import { ChatOpenAI } from "@langchain/openai";
import { StateGraph, END, START } from "@langchain/langgraph";
import { HumanMessage, SystemMessage, ToolMessage } from "@langchain/core/messages";
import { ToolNode } from "@langchain/langgraph/prebuilt";
import { AgentState } from "./state.js";
import config from "../config/config.js";
import { GrafanaMetricsTool } from "../tools/grafana.js";
import { SkyWalkingTraceTool } from "../tools/skywalking.js";
import { SSHLogSearchTool } from "../tools/ssh.js";

import { AIModelFactory } from "./modelFactory.js";

// Initialize Tools
const tools = [
  new GrafanaMetricsTool(),
  new SkyWalkingTraceTool(),
  new SSHLogSearchTool(),
];

// Initialize Model via Factory
const model = AIModelFactory.createModel();

const modelWithTools = model.bindTools(tools);

// Nodes
const reasoner = async (state: typeof AgentState.State) => {
  const { messages } = state;
  const response = await modelWithTools.invoke(messages);
  return { messages: [response] };
};

const toolNode = new ToolNode(tools);

// Conditional Edge Logic
const shouldContinue = (state: typeof AgentState.State) => {
  const messages = state.messages;
  const lastMessage = messages[messages.length - 1];

  if (
    lastMessage &&
    "tool_calls" in lastMessage &&
    Array.isArray(lastMessage.tool_calls) &&
    lastMessage.tool_calls.length > 0
  ) {
    return "tools";
  }
  return END;
};

// Build Graph
const workflow = new StateGraph(AgentState)
  .addNode("reasoner", reasoner)
  .addNode("tools", toolNode)
  .addEdge(START, "reasoner")
  .addConditionalEdges("reasoner", shouldContinue)
  .addEdge("tools", "reasoner");

export const graph = workflow.compile();
