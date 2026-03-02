---
trigger: always_on
---

### Start the Dojo Application (Bash)

Source: https://docs.ag-ui.com/quickstart/middleware

This command installs all project dependencies using pnpm, which is necessary after adding new packages or modifying the dependency list. It prepares the environment to run the AG-UI dojo.

```bash
# Install dependencies
pnpm install

```

--------------------------------

### Run AG-UI Development Server

Source: https://docs.ag-ui.com/quickstart/middleware

Compiles the AG-UI project and starts the development server using the 'turbo run dev' command. This is the initial step to get the application running.

```bash
turbo run dev
```

--------------------------------

### Install Build Utilities (Bash)

Source: https://docs.ag-ui.com/quickstart/middleware

These commands install necessary build tools: protobuf for protocol buffers, turbo for build system acceleration, and pnpm for package management.

```bash
brew install protobuf
```

```bash
npm i turbo
```

```bash
curl -fsSL https://get.pnpm.io/install.sh | sh -
```

--------------------------------

### Start Python Server and Dojo (Bash)

Source: https://docs.ag-ui.com/quickstart/server

These bash commands initiate the Python server and the dojo development environment. The first command installs dependencies and runs the Python server from the 'integrations/openai-server/server/python' directory. The second command installs pnpm dependencies and then runs the dojo build using Turbo.

```bash
cd integrations/openai-server/server/python
poetry install && poetry run dev
```

```bash
# Install dependencies
pnpm install

# Compile the project and run the dojo
turbo run dev
```

--------------------------------

### Start OpenAI Server Python Project

Source: https://docs.ag-ui.com/llms-full

Execute commands to install Python dependencies using poetry and then start the development server for the OpenAI integration. This is typically done in a separate terminal.

```bash
cd integrations/openai-server/server/python
poetry install && poetry run dev
```

--------------------------------

### Install OpenAI SDK

Source: https://docs.ag-ui.com/quickstart/middleware

Command to install the OpenAI SDK using pnpm package manager in the integrations/openai directory. This is a prerequisite for connecting to OpenAI's services.

```bash
cd integrations/openai
pnpm install openai

```

--------------------------------

### Start AG-UI Development Server

Source: https://docs.ag-ui.com/quickstart/applications

Starts the development server for an AG-UI application after project setup. This allows for local testing and development of the agentic application.

```shell
npm run dev
```

--------------------------------

### Install OpenAI SDK with Poetry

Source: https://docs.ag-ui.com/quickstart/server

Installs the OpenAI SDK using Poetry, a dependency management tool for Python. This command should be run in the server's directory.

```bash
cd integrations/openai-server/server/python
poetry add openai
```

--------------------------------

### Install OpenAI SDK for AG-UI

Source: https://docs.ag-ui.com/quickstart/middleware

Installs the official OpenAI SDK using pnpm within the 'integrations/openai' directory. This is a prerequisite for connecting the AG-UI agent to OpenAI's services.

```bash
cd integrations/openai
pnpm install openai
```

--------------------------------

### Install Browser Package

Source: https://docs.ag-ui.com/quickstart/clients

Installs the 'open' package, which is a dependency for the browser tool functionality. This package allows the application to open URLs in the default web browser.

```bash
pnpm add open
```

--------------------------------

### Install AG-UI Protocol SDK

Source: https://docs.ag-ui.com/llms-full

Command to install the AG-UI Protocol SDK using pip.

```bash
pip install ag-ui-protocol
```

--------------------------------

### Install AG-UI Client SDK

Source: https://docs.ag-ui.com/sdk/js/client/overview

Installs the Agent User Interaction Protocol Client SDK using npm. This package provides flexible connection methods for AI agent implementations.

```bash
npm install @ag-ui/client
```

--------------------------------

### Install ag-ui-protocol SDK

Source: https://docs.ag-ui.com/sdk/python/core/overview

Installs the Agent User Interaction Protocol SDK using pip. This is the foundational package for connecting to agent systems.

```bash
pip install ag-ui-protocol
```

--------------------------------

### Install @ag-ui/client Package (Bash)

Source: https://docs.ag-ui.com/llms-full

Command to install the @ag-ui/client package using npm. This package provides the Agent User Interaction Protocol Client SDK.

```bash
npm install @ag-ui/client

```

--------------------------------

### Bash: Install @ag-ui/core Package

Source: https://docs.ag-ui.com/llms-full

Command to install the core @ag-ui/core package using npm, which provides the foundation for the Agent User Interaction Protocol SDK.

```bash
npm install @ag-ui/core
```

--------------------------------

### Install pnpm Package Manager (Bash)

Source: https://docs.ag-ui.com/quickstart/clients

Installs the pnpm package manager globally using npm. pnpm is a fast, disk-space-efficient package manager.

```bash
# Install pnpm
npm install -g pnpm
```

--------------------------------

### Basic Reasoning Flow Example (JSON)

Source: https://docs.ag-ui.com/llms-full

Illustrates a typical sequence of events during a basic reasoning flow. It shows the agent emitting reasoning start with encrypted content, streaming content chunks, and finally ending the reasoning process. This demonstrates the usage of ReasoningStartEvent, ReasoningMessageStartEvent, ReasoningMessageContentEvent, ReasoningMessageEndEvent, and ReasoningEndEvent.

```json
{
  "type": "REASONING_START",
  "messageId": "reasoning-001",
  "encryptedContent": "encrypted-blob-xyz"
}

// Stream reasoning content (visible to client)
{
  "type": "REASONING_MESSAGE_START",
  "messageId": "msg-123",
  "role": "assistant"
}

{
  "type": "REASONING_MESSAGE_CONTENT",
  "messageId": "msg-123",
  "delta": "Let me think through this step by step..."
}

{
  "type": "REASONING_MESSAGE_END",
  "messageId": "msg-123"
}

// End reasoning
{
  "type": "REASONING_END",
  "messageId": "reasoning-001"
}
```

--------------------------------

### Install AG-UI and Mastra Dependencies (Bash)

Source: https://docs.ag-ui.com/quickstart/clients

Installs core AG-UI packages, Mastra ecosystem packages, and AI SDK dependencies. These libraries are essential for building the conversational agent.

```bash
# Core AG-UI packages
pnpm add @ag-ui/client @ag-ui/core @ag-ui/mastra

# Mastra ecosystem packages
pnpm add @mastra/core @mastra/memory @mastra/libsql

# AI SDK and utilities
pnpm add @ai-sdk/openai zod@^3.25
```

--------------------------------

### Install pnpm (Bash)

Source: https://docs.ag-ui.com/llms-full

This command downloads and executes a script to install pnpm, a performant package manager for Node.js. pnpm helps manage dependencies efficiently and can lead to faster installation times and a smaller disk footprint compared to other package managers.

```bash
curl -fsSL https://get.pnpm.io/install.sh | sh - 
```

--------------------------------

### Creating an HttpAgent

Source: https://docs.ag-ui.com/llms-full

Example of how to instantiate an HttpAgent with a specific URL and headers.

```APIDOC
## Creating an HttpAgent

### Description
Demonstrates how to create a new instance of the `HttpAgent`.

### Usage
```typescript
const agent = new HttpAgent({
  url: "https://api.example.com/v1/agent",
  headers: {
    Authorization: "Bearer your-api-key",
  },
});
```
```

--------------------------------

### Copy Middleware Starter Template (Bash)

Source: https://docs.ag-ui.com/quickstart/middleware

Copies the 'middleware-starter' template to a new directory named 'openai' within the integrations folder. This provides a base structure for the new integration.

```bash
cp -r integrations/middleware-starter integrations/openai
```

--------------------------------

### Install @ag-ui/core SDK

Source: https://docs.ag-ui.com/sdk/js/core/overview

Installs the @ag-ui/core package, which serves as the foundation for connecting to agent systems. This package utilizes a streaming event-based architecture with strongly typed data structures.

```bash
npm install @ag-ui/core
```

--------------------------------

### Run Dojo Development Server

Source: https://docs.ag-ui.com/llms-full

Installs project dependencies using pnpm and then compiles and runs the dojo development server. This command launches the AG-UI demo viewer where you can test your integration.

```bash
# Install dependencies
pnpm install

# Compile the project and run the dojo
turbo run dev
```

--------------------------------

### Example JSON for User Feedback Meta Events

Source: https://docs.ag-ui.com/llms-full

Illustrates the JSON structure for MetaEvents used for user feedback, specifically 'thumbs_up' and 'thumbs_down'. These examples show how to include event IDs, timestamps, meta types, and payloads containing message references and user identifiers. The 'thumbs_down' example also demonstrates including a reason and comment.

```json
{
  "id": "evt_123",
  "ts": 1714063982000,
  "type": "META",
  "metaType": "thumbs_up",
  "payload": {
    "messageId": "msg_456",
    "userId": "user_789"
  }
}

{
  "id": "evt_124",
  "ts": 1714063985000,
  "type": "META",
  "metaType": "thumbs_down",
  "payload": {
    "messageId": "msg_456",
    "userId": "user_789",
    "reason": "inaccurate",
    "comment": "The calculation seems incorrect"
  }
}
```

--------------------------------

### Install Turbo (Bash)

Source: https://docs.ag-ui.com/llms-full

This command installs Turbo, a build system, using npm. Turbo is designed to accelerate JavaScript and TypeScript projects by enabling faster builds and tests through techniques like caching and parallel execution.

```bash
npm i turbo
```

--------------------------------

### Clone AG-UI Repository (Bash)

Source: https://docs.ag-ui.com/quickstart/middleware

Clones the AG-UI repository from GitHub and navigates into the project directory. This is the first step in setting up the middleware integration.

```bash
git clone git@github.com:ag-ui-protocol/ag-ui.git
cd ag-ui/
```

--------------------------------

### Example JSON for Annotation Meta Events

Source: https://docs.ag-ui.com/llms-full

Provides JSON examples for MetaEvents used as annotations, including 'note' and 'tag' assignments. These examples showcase how to structure payloads for textual notes with related run IDs and author information, as well as tag assignments with thread identifiers. These events highlight the flexibility in defining payload structures for different annotation purposes.

```json
{
  "id": "evt_789",
  "ts": 1714064001000,
  "type": "META",
  "metaType": "note",
  "payload": {
    "text": "Important question to revisit",
    "relatedRunId": "run_001",
    "author": "user_123"
  }
}

{
  "id": "evt_890",
  "ts": 1714064100000,
  "type": "META",
  "metaType": "tag",
  "payload": {
    "tags": ["important", "follow-up"],
    "threadId": "thread_001"
  }
}
```

--------------------------------

### Install Homebrew Dependency (Bash)

Source: https://docs.ag-ui.com/llms-full

This command installs the Protocol Buffers compiler (protoc) using Homebrew, a package manager for macOS. Protobuf is often used for defining and serializing structured data, which can be relevant for inter-process communication or data storage.

```bash
brew install protobuf
```

--------------------------------

### package.json Scripts Configuration (JSON)

Source: https://docs.ag-ui.com/quickstart/clients

Defines scripts in package.json for common development tasks. Includes commands for starting, watching, building, and cleaning the project.

```json
{
  // ...

  "scripts": {
    "start": "tsx src/index.ts",
    "dev"