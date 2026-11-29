import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { Client } from '@modelcontextprotocol/client';
import { SkillsClient, SkillVerificationError } from '@modelcontextprotocol/client/ext/skills';
import { StdioClientTransport } from '@modelcontextprotocol/client/stdio';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

const ROOT = new URL('../', import.meta.url);
const SKILL_URI = 'skill://agent-harness-metrics/SKILL.md';

let client: Client;
let skills: SkillsClient;

beforeAll(async () => {
  client = new Client({ name: 'mountain-mcp-test', version: '0.0.0' });
  await client.connect(
    new StdioClientTransport({
      command: process.execPath,
      args: [fileURLToPath(new URL('dist/index.js', ROOT))]
    })
  );
  skills = new SkillsClient(client);
});

afterAll(async () => {
  await client?.close();
});

describe('mountain-mcp over stdio', () => {
  it('declares the skills extension and points to the skill from its instructions', () => {
    expect(skills.supported).toBe(true);
    expect(client.getInstructions()).toContain(SKILL_URI);
  });

  it('lists the bundled skill with its verbatim frontmatter', async () => {
    const { skills: entries, invalid } = await skills.list();

    expect(invalid).toEqual([]);
    expect(entries.map(entry => entry.uri)).toEqual([SKILL_URI]);
    expect(entries[0]?.frontmatter.name).toBe('agent-harness-metrics');
    expect(entries[0]?.frontmatter.description).toMatch(/coding-agent harness/);
  });

  it('serves SKILL.md byte-for-byte after digest, size and frontmatter verification', async () => {
    const { skill } = await skills.get(SKILL_URI);
    const result = await skills.read(skill);

    expect(result.verified).toBe(true);
    expect(result.text).toBe(readFileSync(new URL('skills/agent-harness-metrics/SKILL.md', ROOT), 'utf8'));
  });

  it('refuses files that are not part of the skill', async () => {
    const { skill } = await skills.get(SKILL_URI);

    await expect(skills.read(skill, 'references/MISSING.md')).rejects.toBeInstanceOf(SkillVerificationError);
  });
});
