"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const globals_1 = require("@jest/globals");
// 1. Define the mock factory
const mockGet = globals_1.jest.fn();
globals_1.jest.unstable_mockModule('axios', () => ({
    default: {
        get: mockGet,
    },
}));
// 2. Import the module under test (it will use the mock)
// const { GrafanaMetricsTool } = await import('../src/tools/grafana.js');
let GrafanaMetricsTool;
describe('GrafanaMetricsTool', () => {
    let tool; // Using any for tool instance since we are importing dynamically and types are tricky with mocks
    beforeAll(async () => {
        const module = await import('../src/tools/grafana.js');
        GrafanaMetricsTool = module.GrafanaMetricsTool;
    });
    beforeEach(() => {
        tool = new GrafanaMetricsTool();
        process.env.GRAFANA_URL = 'http://mock-grafana';
        mockGet.mockReset(); // Reset mock before each test
    });
    it('should return metrics data on success', async () => {
        const mockData = {
            status: 'success',
            data: { result: [{ metric: {}, values: [] }] }
        };
        mockGet.mockResolvedValue({ data: mockData });
        const result = await tool._call('up');
        expect(result).toContain('values');
        expect(mockGet).toHaveBeenCalled();
    });
    it('should handle errors gracefully', async () => {
        mockGet.mockRejectedValue(new Error('Network Error'));
        const result = await tool._call('up');
        expect(result).toContain('Error querying Grafana');
    });
});
//# sourceMappingURL=grafana.test.js.map