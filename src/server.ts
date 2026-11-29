import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { McpServer } from '@modelcontextprotocol/server';
import type { SkillCatalog } from '@modelcontextprotocol/server/ext/skills';
import { loadSkills } from '@modelcontextprotocol/server/ext/skills/node';

// Resolves to the repo/package root from both src/ and dist/.
const ROOT = new URL('../', import.meta.url);

export const SKILLS_DIR = fileURLToPath(new URL('skills/', ROOT));

export const SERVER_NAME = 'mountain-mcp';

export const SERVER_VERSION: string = JSON.parse(readFileSync(new URL('package.json', ROOT), 'utf8')).version;

/** Loads the bundled skills once; the catalog can be attached to any number of servers. */
export function loadBundledSkills(dir: string = SKILLS_DIR): Promise<SkillCatalog> {
  // strict: a malformed bundled skill is a packaging bug, so fail at startup instead of silently dropping it.
  return loadSkills(dir, { strict: true });
}

export function createServer(skills: SkillCatalog): McpServer {
  const catalog = skills.entries
    .map(skill => `- ${skill.uri}: ${skill.frontmatter.description}`)
    .join('\n');

  const server = new McpServer(
    { name: SERVER_NAME, version: SERVER_VERSION },
    {
      instructions:
        'This server publishes agent skills through the io.modelcontextprotocol/skills extension ' +
        '(skills/list, skills/get, and resources/read on skill:// URIs). Available skills:\n' +
        catalog
    }
  );
  skills.attach(server);
  return server;
}
