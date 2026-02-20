import fs from 'fs';
import path from 'path';
import yaml from 'js-yaml';
import { Skill, SkillMetadata, SkillInstructions, SkillResources, SkillResult, ParameterProperty } from './types.js';

/**
 * Parse YAML frontmatter from markdown content
 * Returns { metadata, body } where metadata is from YAML frontmatter
 */
function parseFrontmatter(content: string): { metadata: SkillMetadata; body: string } {
  const frontmatterRegex = /^---\s*\n([\s\S]*?)\n---\s*\n([\s\S]*)$/;
  const match = content.match(frontmatterRegex);

  if (!match) {
    throw new Error('Invalid skill file: missing YAML frontmatter');
  }

  const yamlContent = match[1];
  const body = match[2];

  const metadata = yaml.load(yamlContent) as SkillMetadata;

  if (!metadata.name || !metadata.description) {
    throw new Error('Invalid skill metadata: missing name or description');
  }

  return { metadata, body };
}

/**
 * Filesystem-based Skill implementation
 * Loads content progressively based on the three-level architecture
 */
class FilesystemSkill implements Skill {
  metadata: SkillMetadata;
  path: string;
  parameters: {
    type: 'object';
    properties: Record<string, ParameterProperty>;
    required?: string[];
  };

  // Backward compatibility properties
  get name(): string {
    return this.metadata.name;
  }

  get description(): string {
    return this.metadata.description;
  }

  private instructionsCache: SkillInstructions | null = null;

  constructor(skillPath: string, metadata: SkillMetadata) {
    this.path = skillPath;
    this.metadata = metadata;
    this.parameters = {
      type: 'object',
      properties: {
        query: {
          type: 'string',
          description: 'The user request or query related to this skill',
        },
      },
    };
  }

  /**
   * Load Level 2: Instructions from SKILL.md
   * This is called when the skill is triggered
   */
  async loadInstructions(): Promise<SkillInstructions> {
    if (this.instructionsCache) {
      return this.instructionsCache;
    }

    const skillMdPath = path.join(this.path, 'SKILL.md');

    if (!fs.existsSync(skillMdPath)) {
      throw new Error(`SKILL.md not found in skill directory: ${this.path}`);
    }

    const content = fs.readFileSync(skillMdPath, 'utf-8');
    const { body } = parseFrontmatter(content);

    // Discover additional instruction files
    const additionalFiles: string[] = [];
    const files = fs.readdirSync(this.path);
    for (const file of files) {
      if (file !== 'SKILL.md' && file.endsWith('.md')) {
        additionalFiles.push(file);
      }
    }

    this.instructionsCache = {
      content: body,
      additionalFiles: additionalFiles.length > 0 ? additionalFiles : undefined,
    };

    return this.instructionsCache;
  }

  /**
   * Get Level 3: Available resources
   */
  getResources(): SkillResources {
    const resources: SkillResources = {};
    const scriptsDir = path.join(this.path, 'scripts');
    const resourcesDir = path.join(this.path, 'resources');

    if (fs.existsSync(scriptsDir)) {
      resources.scripts = fs
        .readdirSync(scriptsDir)
        .filter((f) => f.endsWith('.py') || f.endsWith('.js') || f.endsWith('.sh'));
    }

    if (fs.existsSync(resourcesDir)) {
      resources.resources = fs.readdirSync(resourcesDir);
    }

    return resources;
  }

  /**
   * Execute the skill
   * Loads instructions (Level 2) and resources (Level 3) as needed
   */
  async execute(params: Record<string, unknown>): Promise<SkillResult> {
    try {
      // Load instructions when skill is triggered
      const instructions = await this.loadInstructions();
      const resources = this.getResources();

      // Build execution context
      const context = {
        query: params.query as string,
        instructions: instructions.content,
        workingDirectory: process.cwd(),
        availableScripts: resources.scripts || [],
        availableResources: resources.resources || [],
      };

      // For now, return the instructions as context for the LLM
      // In a more advanced implementation, this could execute scripts
      let output = `## Skill: ${this.metadata.name}\n\n`;
      output += `## Instructions\n\n${instructions.content}\n`;

      if (instructions.additionalFiles?.length) {
        output += `\n## Additional Reference Files\n`;
        output += `Available: ${instructions.additionalFiles.join(', ')}\n`;
      }

      if (resources.scripts?.length) {
        output += `\n## Available Scripts\n`;
        output += `${resources.scripts.join(', ')}\n`;
      }

      return {
        success: true,
        output,
      };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      return {
        success: false,
        output: '',
        error: errorMessage,
      };
    }
  }
}

/**
 * Registry for managing skills
 * Supports loading skills from filesystem with three-level architecture:
 * - Level 1: Metadata (YAML frontmatter) - always loaded
 * - Level 2: Instructions (SKILL.md body) - loaded when triggered
 * - Level 3: Resources (scripts, files) - loaded as needed
 */
export class SkillRegistry {
  private skills: Map<string, Skill> = new Map();
  private skillsDirectory: string;

  constructor(skillsDirectory?: string) {
    this.skillsDirectory = skillsDirectory || path.join(process.cwd(), 'src', 'skills');
  }

  /**
   * Load all skills from the skills directory
   * Only loads Level 1 metadata at startup
   */
  loadFromDirectory(): void {
    if (!fs.existsSync(this.skillsDirectory)) {
      console.warn(`Skills directory not found: ${this.skillsDirectory}`);
      return;
    }

    const entries = fs.readdirSync(this.skillsDirectory, { withFileTypes: true });

    for (const entry of entries) {
      if (entry.isDirectory()) {
        const skillPath = path.join(this.skillsDirectory, entry.name);
        const skillMdPath = path.join(skillPath, 'SKILL.md');

        if (fs.existsSync(skillMdPath)) {
          try {
            const content = fs.readFileSync(skillMdPath, 'utf-8');
            const { metadata } = parseFrontmatter(content);
            const skill = new FilesystemSkill(skillPath, metadata);
            this.register(skill);
          } catch (error) {
            const errorMessage = error instanceof Error ? error.message : 'Unknown error';
            console.warn(`Failed to load skill from ${skillPath}: ${errorMessage}`);
          }
        }
      }
    }
  }

  /**
   * Register a skill
   */
  register(skill: Skill): void {
    if (this.skills.has(skill.metadata.name)) {
      throw new Error(`Skill '${skill.metadata.name}' is already registered`);
    }
    this.skills.set(skill.metadata.name, skill);
  }

  /**
   * Get a skill by name
   */
  get(name: string): Skill | undefined {
    return this.skills.get(name);
  }

  /**
   * Check if a skill exists
   */
  has(name: string): boolean {
    return this.skills.has(name);
  }

  /**
   * Get all registered skills
   */
  getAll(): Skill[] {
    return Array.from(this.skills.values());
  }

  /**
   * Get skill names
   */
  getNames(): string[] {
    return Array.from(this.skills.keys());
  }

  /**
   * Get all skill metadata (Level 1 only)
   * This is used for the system prompt - lightweight discovery
   */
  getAllMetadata(): SkillMetadata[] {
    return this.getAll().map((skill) => skill.metadata);
  }

  /**
   * Execute a skill by name
   * This loads Level 2 (instructions) and Level 3 (resources) as needed
   */
  async execute(name: string, params: Record<string, unknown>): Promise<string> {
    const skill = this.get(name);
    if (!skill) {
      throw new Error(`Skill '${name}' not found`);
    }

    const result = await skill.execute(params);

    if (result.success) {
      return result.output;
    } else {
      throw new Error(result.error || 'Skill execution failed');
    }
  }

  /**
   * Get tools definition for LLM (function calling format)
   * Uses Level 1 metadata only
   */
  getToolsDefinition(): unknown[] {
    return this.getAll().map((skill) => ({
      type: 'function',
      function: {
        name: skill.metadata.name,
        description: skill.metadata.description,
        parameters: skill.parameters,
      },
    }));
  }

  /**
   * Clear all registered skills
   */
  clear(): void {
    this.skills.clear();
  }
}
