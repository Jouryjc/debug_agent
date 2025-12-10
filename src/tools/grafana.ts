import axios from 'axios';
import config from '../config/config.js';
import { Tool } from '@langchain/core/tools';

export class GrafanaMetricsTool extends Tool {
  name = 'grafana_metrics';
  description = 'Queries metrics from Grafana. Input should be a PromQL query string.';

  async _call(query: string): Promise<string> {
    try {
      const response = await axios.get(`${config.GRAFANA_URL}/api/datasources/proxy/1/api/v1/query_range`, { // Assuming Prometheus datasource ID 1 for simplicity, can be parameterized
        params: {
          query: query,
          start: Math.floor(Date.now() / 1000) - 3600, // Last 1 hour
          end: Math.floor(Date.now() / 1000),
          step: 15
        },
        headers: config.GRAFANA_API_KEY ? { Authorization: `Bearer ${config.GRAFANA_API_KEY}` } : {}
      });

      if (response.data.status === 'success') {
        return JSON.stringify(response.data.data.result);
      } else {
        return `Error querying Grafana: ${response.data.error}`;
      }
    } catch (error: any) {
      return `Error querying Grafana: ${error.message}`;
    }
  }
}
