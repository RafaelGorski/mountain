#!/usr/bin/env node
import { serveStdio } from '@modelcontextprotocol/server/stdio';
import { createServer, loadBundledSkills, SERVER_NAME, SERVER_VERSION } from './server.js';

const HELP = `${SERVER_NAME} ${SERVER_VERSION}

A stdio MCP server that serves agent skills (io.modelcontextprotocol/skills).
It is started by an MCP client and speaks JSON-RPC on stdin/stdout.

Usage: ${SERVER_NAME} [--help] [--version]
`;

const flag = process.argv[2];
if (flag === '--help' || flag === '-h') {
  process.stdout.write(HELP);
} else if (flag === '--version' || flag === '-v') {
  process.stdout.write(`${SERVER_VERSION}\n`);
} else {
  try {
    const skills = await loadBundledSkills();
    serveStdio(() => createServer(skills));
    // stdout carries the protocol, so all diagnostics go to stderr.
    console.error(`${SERVER_NAME} ${SERVER_VERSION} serving ${skills.entries.length} skill(s) over stdio`);
  } catch (error) {
    console.error(`${SERVER_NAME}: failed to start:`, error);
    process.exit(1);
  }
}
