import { BaseMessage } from "@langchain/core/messages";
import { Annotation } from "@langchain/langgraph";

export const AgentState = Annotation.Root({
  messages: Annotation<BaseMessage[]>({
    reducer: (x, y) => x.concat(y),
    default: () => [],
  }),
  // Context for the diagnosis
  diagnosisContext: Annotation<any>({
    reducer: (x, y) => ({ ...x, ...y }),
    default: () => ({}),
  }),
  // Final report structure
  report: Annotation<string>({
    reducer: (x, y) => y, // Last write wins
    default: () => "",
  }),
});
