# mountain-mcp

A [stdio](https://modelcontextprotocol.io/specification/2025-11-25/basic/transports#stdio) MCP server that engineers can run locally. It publishes agent skills through the official [`io.modelcontextprotocol/skills`](https://github.com/modelcontextprotocol/ext-skills) extension ([SEP-2640](https://modelcontextprotocol.io/seps/2640-skills-extension)), so any MCP client that supports the extension can discover, verify and load them.

## Skills

| Skill | URI | Purpose |
| --- | --- | --- |
| [`agent-harness-metrics`](skills/agent-harness-metrics/SKILL.md) | `skill://agent-harness-metrics/SKILL.md` | Metric definitions and measurement rules for coding-agent harness monitoring. |

The server advertises the extension (`skills/list`, `skills/get`, `resources/directory/read`) and serves every skill file with `resources/read`, along with its SHA-256 digest and size. Clients that do not implement the extension can still read the files as ordinary `skill://` resources, and the server `instructions` point at each skill.

## Install

Requires Node.js 20 or later.

**From a clone**

```sh
git clone https://github.com/RafaelGorski/mountain.git
cd mountain
npm install   # also builds dist/ via the prepare script
```

**Without cloning**

```sh
npx -y github:RafaelGorski/mountain
```

## Configure your MCP client

The server speaks JSON-RPC on stdin/stdout, so the client starts it. Replace the path when running from a clone.

VS Code (`.vscode/mcp.json`):

```json
{
  "servers": {
    "mountain": {
      "type": "stdio",
      "command": "node",
      "args": ["/absolute/path/to/mountain/dist/index.js"]
    }
  }
}
```

Clients that use the `mcpServers` format (Claude, Cursor, and others):

```json
{
  "mcpServers": {
    "mountain": {
      "command": "npx",
      "args": ["-y", "github:RafaelGorski/mountain"]
    }
  }
}
```

Diagnostics go to stderr, so stdout stays reserved for the protocol.

## Add a skill

Create `skills/<skill-name>/SKILL.md` that follows the [Agent Skills specification](https://agentskills.io/specification). The folder name must equal the `name` in the frontmatter. Supporting files (references, templates) can live next to `SKILL.md` and are served and verified too.

A skill that breaks a rule fails the server at startup (`strict` mode), so packaging mistakes surface immediately.

## Develop

```sh
npm run build       # compile src/ to dist/
npm test            # build, then run the end-to-end stdio tests
npm start           # run the server (waits for an MCP client on stdin)
```

The tests start the built server over stdio and use the SDK's `SkillsClient` to list the catalog and verify each file against its published digest.

## Layout

```
skills/   Agent Skills served by the MCP server
src/      Server (server.ts) and stdio entry point (index.ts)
test/     End-to-end tests
```
