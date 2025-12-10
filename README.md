# Debug Agent

Intelligent Debugging Assistant CLI powered by LangChain and ZenMux (GPT-4o).

## Overview

Debug Agent is a command-line interface tool designed to assist developers and DevOps engineers in diagnosing system issues. It integrates with Grafana, SkyWalking, and SSH logs to gather data and uses an AI agent to analyze the information and provide actionable diagnostic reports.

## Features

- **Interactive Diagnosis**: Step-by-step interactive CLI for diagnosing issues.
- **Multi-Source Data Collection**:
  - **Grafana Metrics**: Fetches system metrics (e.g., CPU, memory).
  - **SkyWalking Traces**: Retrieves application traces for performance bottlenecks.
  - **SSH Logs**: Searches server logs for errors and anomalies.
- **AI-Powered Analysis**: Uses ZenMux (GPT-4o) to analyze gathered data and suggest fixes.
- **Continuous Conversation**: Supports multi-turn dialogue to refine the diagnosis.
- **Session Management**: Save and resume diagnostic sessions.

## Installation

1.  **Clone the repository:**
    ```bash
    git clone git@github.com:Jouryjc/debug_agent.git
    cd debug_agent
    ```

2.  **Install dependencies:**
    ```bash
    npm install
    ```

3.  **Configure Environment Variables:**
    Create a `.env` file in the root directory and add the necessary configurations:
    ```env
    # AI Provider Configuration
    AI_PROVIDER=zenmux
    ZENMUX_API_KEY=your_zenmux_api_key
    ZENMUX_BASE_URL=https://api.zenmux.com/v1
    MODEL_NAME=gpt-4o
    MODEL_TEMPERATURE=0

    # Tool Configurations
    GRAFANA_URL=http://your-grafana-url
    GRAFANA_API_KEY=your_grafana_api_key
    SKYWALKING_URL=http://your-skywalking-url
    SSH_HOST=your-ssh-host
    SSH_USERNAME=your-username
    SSH_PRIVATE_KEY_PATH=/path/to/your/private/key
    ```

4.  **Build the project:**
    ```bash
    npm run build
    ```

## Usage

Start the interactive diagnosis session:

```bash
npm run start -- diagnose
```

Follow the on-screen prompts to describe your problem and interact with the agent.

## Project Structure

- `src/index.ts`: Entry point of the CLI application.
- `src/agent/`: Contains the LangGraph agent logic and state definitions.
- `src/tools/`: Implementation of data collection tools (Grafana, SkyWalking, SSH).
- `src/config/`: Configuration management.
- `src/utils/`: Utility functions (persistence, metrics).
- `tests/`: Unit tests.

## Contributing

Pull requests are welcome. For major changes, please open an issue first to discuss what you would like to change.

## License

[ISC](LICENSE)
