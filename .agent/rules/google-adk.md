---
trigger: always_on
---

### Start ADK Web Interface Server

Source: https://google.github.io/adk-docs/get-started/python

Launches the ADK web user interface server on a specified port, providing a chat-based interface for testing agents. Must be run from the parent directory containing agent projects and is intended for development and debugging only.

```bash
adk web --port 8000
```

--------------------------------

### Install Google ADK Python Library with A2A Dependencies

Source: https://google.github.io/adk-docs/a2a/quickstart-exposing

This command installs the `google-adk` Python library, including its A2A-specific dependencies, into your current environment. It ensures that all necessary packages required for developing and running A2A agents are available.

```bash
pip install google-adk[a2a]
```

--------------------------------

### Complete BuiltInPlanner Example with Weather and Time Tools

Source: https://google.github.io/adk-docs/agents/llm-agents

Full example demonstrating BuiltInPlanner setup with LlmAgent, including ThinkingConfig initialization, tool definitions (get_weather and get_current_time), and agent configuration. Shows how to create a weather and time agent with thinking capabilities enabled and a 256-token thinking budget.

```python
from dotenv import load_dotenv
import asyncio
import os
from google.genai import types
from google.adk.agents.llm_agent import LlmAgent
from google.adk.runners import Runner
from google.adk.sessions import InMemorySessionService
from google.adk.artifacts.in_memory_artifact_service import InMemoryArtifactService
from google.adk.planners import BasePlanner, BuiltInPlanner, PlanReActPlanner
from google.adk.models import LlmRequest
from google.genai.types import ThinkingConfig
from google.genai.types import GenerateContentConfig
import datetime
from zoneinfo import ZoneInfo

APP_NAME = "weather_app"
USER_ID = "1234"
SESSION_ID = "session1234"

def get_weather(city: str) -> dict:
    """Retrieves the current weather report for a specified city.

    Args:
        city (str): The name of the city for which to retrieve the weather report.

    Returns:
        dict: status and result or error msg.
    """
    if city.lower() == "new york":
        return {
            "status": "success",
            "report": (
                "The weather in New York is sunny with a temperature of 25 degrees"
                " Celsius (77 degrees Fahrenheit)."
            ),
        }
    else:
        return {
            "status": "error",
            "error_message": f"Weather information for '{city}' is not available.",
        }

def get_current_time(city: str) -> dict:
    """Returns the current time in a specified city.

    Args:
        city (str): The name of the city for which to retrieve the current time.

    Returns:
        dict: status and result or error msg.
    """
    if city.lower() == "new york":
        tz_identifier = "America/New_York"
    else:
        return {
            "status": "error",
            "error_message": (
                f"Sorry, I don't have timezone information for {city}."
            ),
        }

    tz = ZoneInfo(tz_identifier)
    now = datetime.datetime.now(tz)
    report = (
        f'The current time in {city} is {now.strftime("%Y-%m-%d %H:%M:%S %Z%z")}'
    )
    return {"status": "success", "report": report}

thinking_config = ThinkingConfig(
    include_thoughts=True,
    thinking_budget=256
)
print("ThinkingConfig:", thinking_config)

planner = BuiltInPlanner(
    thinking_config=thinking_config
)
print("BuiltInPlanner created.")

agent = LlmAgent(
    model="gemini-2.5-pro-preview-03-25",
    name="weather_and_time_agent",
    instruction="You are an agent that returns time and weather",
    planner=planner,
    tools=[get_weather, get_current_time]
)
```

--------------------------------

### Install Agent Development Kit - Go

Source: https://google.github.io/adk-docs/index

Install the Google ADK package for Go using go get. This command retrieves the core ADK library required to develop AI agents in Go.

```bash
go get google.golang.org/adk
```

--------------------------------

### Initialize npm project and install ADK dependencies

Source: https://google.github.io/adk-docs/get-started/typescript

Configures an npm project as an ES module, sets the main entry point, and installs the ADK TypeScript library along with development tools. Run these commands from the project root directory to set up all required dependencies.

```bash
cd my-agent/
# initialize a project as an ES module
npm init --yes
npm pkg set type="module"
npm pkg set main="agent.ts"
# install ADK libraries
npm install @google/adk
# install dev tools as a dev dependency
npm install -D @google/adk-devtools
```

--------------------------------

### Initialize Go Modules and Install Dependencies

Source: https://google.github.io/adk-docs/get-started/go

Initializes Go module management for the ADK agent project and resolves all import dependencies. Executes go mod init to create module configuration and go mod tidy to download and manage required packages based on import statements.

```bash
go mod init my-agent/main
go mod tidy
```

--------------------------------

### Clone and setup Restate Google ADK example

Source: https://google.github.io/adk-docs/integrations/restate

Clone the restate-google-adk-example repository and navigate to the hello-world example directory to access the durable agent implementation.

```bash
git clone https://github.com/restatedev/restate-google-adk-example.git
cd restate-google-adk-example/examples/hello-world
```

--------------------------------

### Navigate to a2a_basic sample directory in Go

Source: https://google.github.io/adk-docs/a2a/quickstart-consuming-go

Changes to the a2a_basic example directory to access the multi-agent system sample code. This directory contains the main root agent and remote prime agent implementations.

```bash
cd examples/go/a2a_basic
```

--------------------------------

### ExampleUtils.buildExampleSi(BaseExampleProvider, String)

Source: https://google.github.io/adk-docs/api-reference/java/com/google/adk/examples/class-use/BaseExampleProvider

Builds a formatted few-shot example string for a given query using the provided BaseExampleProvider. This utility method generates example strings that can be used to enhance LLM prompts with contextual examples.

```APIDOC
## POST ExampleUtils Build Example String

### Description
Builds a formatted few-shot example string for the given query using the provided example provider.

### Method
STATIC

### Class
com.google.adk.examples.ExampleUtils

### Parameters
#### Method Parameters
- **exampleProvider** (BaseExampleProvider) - Required - The example provider to use for generating examples
- **query** (String) - Required - The query string for which to build examples

### Return Type
`String`

### Description
Returns a formatted string containing few-shot examples relevant to the provided query.

### Usage Example
```java
BaseExampleProvider provider = new CustomExampleProvider();
String query = "What is the capital of France?";
String exampleString = ExampleUtils.buildExampleSi(provider, query);
System.out.println(exampleString);
// Output: Formatted few-shot examples for the query
```
```

--------------------------------

### BaseExampleProvider - getExamples(String query)

Source: https://google.github.io/adk-docs/api-reference/java/com/google/adk/examples/class-use/Example

Retrieves a list of Example objects based on a query string. This method queries the example provider and returns matching examples that can be used for few-shot learning or agent configuration.

```APIDOC
## BaseExampleProvider.getExamples(String query)

### Description
Retrieves a list of Example objects based on a query string. This method searches the example provider and returns matching examples that can be used for few-shot learning or agent configuration.

### Method
GET (conceptual)

### Endpoint
N/A - Java Method

### Parameters
#### Method Parameters
- **query** (String) - Required - Query string to filter and retrieve matching examples

### Return Type
- **List<Example>** - Returns a list of Example objects matching the query

### Usage Example
```java
BaseExampleProvider provider = new ExampleProvider();
List<Example> examples = provider.getExamples("classification");
```

### Related Classes
- **BaseExampleProvider** - Base class for example providers
- **Example** - Individual example data object
- **List** - Java collection containing Example objects
```

--------------------------------

### Setup A2A Web Launcher and Server Configuration in Go

Source: https://google.github.io/adk-docs/a2a/quickstart-exposing-go

Initializes the A2A web launcher on port 8001 and creates the ADK configuration with a single agent loader and in-memory session service. The launcher dynamically generates the agent card and handles incoming A2A requests. Includes error handling for launcher parsing and execution.

```go
port := 8001
webLauncher := web.NewLauncher(a2a.NewLauncher())
_, err = webLauncher.Parse([]string{
    "--port", strconv.Itoa(port),
    "a2a", "--a2a_agent_url", "http://localhost:" + strconv.Itoa(port),
})
if err != nil {
    log.Fatalf("launcher.Parse() error = %v", err)
}

config := &launcher.Config{
    AgentLoader:    agent.NewSingleLoader(primeAgent),
    SessionService: session.InMemoryService(),
}

log.Printf("Starting A2A prime checker server on port %d\n", port)
if err := webLauncher.Run(context.Background(), config); err != nil {
    log.Fatalf("webLauncher.Run() error = %v", err)
}
```

--------------------------------

### Launch ADK Web Server - Bash Command

Source: https://google.github.io/adk-docs/a2a/quickstart-exposing

Start the ADK web server in a separate terminal to launch the development UI. This command runs the web server on the specified samples directory and makes it accessible at http://localhost:8000 for interacting with the root agent.

```bash
adk web contributing/samples/
```

--------------------------------

### Launch ADK Agent Web Interface for Development with Maven

Source: https://google.github.io/adk-docs/get-started/java

This Maven command starts the ADK web server, providing a local web-based chat interface for the agent, accessible at `http://localhost:8000`. It's intended for development and debugging purposes only, allowing easy interaction and testing of the agent.

```shell
mvn compile exec:java \
    -Dexec.mainClass="com.google.adk.web.AdkWebServer" \
    -Dexec.args="--adk.agents.source-dir=target --server.port=8000"
```

--------------------------------

### Run ADK agent with web interface

Source: https://google.github.io/adk-docs/get-started/typescript

Starts the ADK web interface for the agent, launching a local web server with a chat interface accessible at localhost:8000. This development-only interface allows testing the agent through a browser-based UI.

```bash
npx adk web
```

--------------------------------

### Create Go module and install ADK

Source: https://google.github.io/adk-docs/get-started/installation

Initialize a new Go module and add Google ADK as a dependency using go get. This updates the go.mod file with the ADK dependency.

```bash
go mod init example.com/my-agent
```

```bash
go get google.golang.org/adk
```

--------------------------------

### Initial ADK Project File Structure Example

Source: https://google.github.io/adk-docs/deploy/agent-engine/asp

This snippet illustrates the typical starting file structure of an ADK project, using 'multi_tool_agent' as a reference. It shows the core Python files like `__init__.py` and `agent.py`, along with a `.env` file for environment variables, before any modifications by the ASP tools.

```plaintext
multi_tool_agent/
├─ __init__.py
├─ agent.py
└─ .env
```

--------------------------------

### Java: Configure LLM Agent with Guardrail Example Setup

Source: https://google.github.io/adk-docs/callback