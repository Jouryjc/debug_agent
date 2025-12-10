import axios from 'axios';
import config from '../config/config.js';
import { Tool } from '@langchain/core/tools';

export class SkyWalkingTraceTool extends Tool {
  name = 'skywalking_traces';
  description = 'Fetches traces from SkyWalking. Input should be a service name or trace ID.';

  async _call(input: string): Promise<string> {
    try {
        // Simplified GraphQL query for traces
        const query = `
        query queryTraces($condition: TraceQueryCondition) {
            queryBasicTraces(condition: $condition) {
                traces {
                    key: segmentId
                    endpointNames
                    duration
                    start
                    isError
                    traceIds
                }
                total
            }
        }`;

        const variables = {
            condition: {
                queryDuration: {
                    start: new Date(Date.now() - 3600 * 1000).toISOString().split('.')[0]?.replace('T', ' '), // Last 1 hour, simplified format
                    end: new Date().toISOString().split('.')[0]?.replace('T', ' '),
                    step: "MINUTE"
                },
                traceState: "ALL",
                paging: {
                    pageNum: 1,
                    pageSize: 10,
                    needTotal: true
                },
                // If input looks like a trace ID, we might need a different query or logic, 
                // but here we treat it as a potential service name filter if possible, 
                // or just basic query. SkyWalking GraphQL is complex.
                // For this MVP, let's assume we are querying general traces or searching by service if implemented.
            }
        };

      const response = await axios.post(config.SKYWALKING_URL, {
        query,
        variables
      });

      if (response.data.errors) {
        return `Error querying SkyWalking: ${JSON.stringify(response.data.errors)}`;
      }

      return JSON.stringify(response.data.data.queryBasicTraces);
    } catch (error: any) {
      return `Error querying SkyWalking: ${error.message}`;
    }
  }
}
