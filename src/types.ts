/**
 * Skill execution result
 */
export interface SkillResult {
  success: boolean;
  output: string;
  error?: string;
}

/**
 * Level 1: Skill Metadata (from YAML frontmatter)
 * Always loaded at startup - lightweight discovery information
 */
export interface SkillMetadata {
  /**
   * Unique name of the skill
   */
  name: string;

  /**
   * Description of what the skill does (used for triggering)
   */
  description: string;
}

/**
 * Level 2: Skill Instructions (from SKILL.md body)
 * Loaded when skill is triggered - procedural knowledge and workflows
 */
export interface SkillInstructions {
  /**
   * The markdown content of SKILL.md
   */
  content: string;

  /**
   * Additional instruction files (e.g., FORMS.md, REFERENCE.md)
   */
  additionalFiles?: string[];
}

/**
 * Level 3: Skill Resources
 * Loaded as needed - code scripts, templates, reference data
 */
export interface SkillResources {
  /**
   * Available script files
   */
  scripts?: string[];

  /**
   * Available resource files
   */
  resources?: string[];
}

/**
 * Complete Skill definition (combines all three levels)
 */
export interface Skill {
  /**
   * Skill metadata (Level 1 - always loaded)
   */
  metadata: SkillMetadata;

  /**
   * Path to the skill directory
   */
  path: string;

  /**
   * JSON Schema for the skill's parameters
   */
  parameters: {
    type: 'object';
    properties: Record<string, ParameterProperty>;
    required?: string[];
  };

  /**
   * Execute the skill with given parameters
   * This loads Level 2 (instructions) and Level 3 (resources) as needed
   */
  execute(params: Record<string, unknown>): Promise<SkillResult>;

  /**
   * Load skill instructions (Level 2)
   */
  loadInstructions(): Promise<SkillInstructions>;

  /**
   * Get available resources (Level 3)
   */
  getResources(): SkillResources;

  // Backward compatibility properties (deprecated, use metadata.name/metadata.description)
  /** @deprecated Use metadata.name instead */
  name: string;
  /** @deprecated Use metadata.description instead */
  description: string;
}

/**
 * Parameter property definition
 */
export interface ParameterProperty {
  type: 'string' | 'number' | 'boolean' | 'object' | 'array';
  description: string;
  items?: { type: string };
}

/**
 * Message types for conversation
 */
export interface Message {
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp?: Date;
}

/**
 * Tool call representation
 */
export interface ToolCall {
  name: string;
  parameters: Record<string, unknown>;
}

/**
 * Agent configuration
 */
export interface AgentConfig {
  apiKey?: string;
  model?: string;
  workingDirectory?: string;
}
