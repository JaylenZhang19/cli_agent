/**
 * Skills index - re-exports for backward compatibility
 * 
 * Note: Skills are now filesystem-based and stored in the /skills directory.
 * Each skill is a directory containing SKILL.md with YAML frontmatter.
 * 
 * Use SkillRegistry to load skills from the filesystem:
 * 
 * ```typescript
 * const registry = new SkillRegistry();
 * registry.loadFromDirectory();
 * ```
 */

export { SkillRegistry } from '../skill-registry.js';
