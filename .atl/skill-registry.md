# Skill Registry

**Delegator use only.** Any agent that launches sub-agents reads this registry to resolve compact rules, then injects them directly into sub-agent prompts. Sub-agents do NOT read this registry or individual SKILL.md files.

See `_shared/skill-resolver.md` for the full resolution protocol.

## User Skills

| Trigger | Skill | Path |
|---------|-------|------|
| When creating a GitHub issue, reporting a bug, or requesting a feature | issue-creation | C:\Users\raype\.config\opencode\skills\issue-creation\SKILL.md |
| When creating a pull request, opening a PR, or preparing changes for review | branch-pr | C:\Users\raype\.config\opencode\skills\branch-pr\SKILL.md |
| When user says "judgment day", "review adversarial", "dual review", "doble review" | judgment-day | C:\Users\raype\.config\opencode\skills\judgment-day\SKILL.md |
| When writing Go tests, using teatest, or adding test coverage | go-testing | C:\Users\raype\.config\opencode\skills\go-testing\SKILL.md |
| When user says "update skills", "skill registry", "actualizar skills" | skill-registry | C:\Users\raype\.config\opencode\skills\skill-registry\SKILL.md |

## Compact Rules

Pre-digested rules per skill. Delegators copy matching blocks into sub-agent prompts as `## Project Standards (auto-resolved)`.

### issue-creation
- Blank issues are disabled — MUST use a template (bug report or feature request)
- Every issue gets `status:needs-review` automatically on creation
- A maintainer MUST add `status:approved` before any PR can be opened
- Questions go to Discussions, not issues
- Search existing issues for duplicates before creating new ones

### branch-pr
- Every PR MUST link an approved issue — no exceptions
- Every PR MUST have exactly one `type:*` label
- Automated checks must pass before merge is possible
- Blank PRs without issue linkage will be blocked by GitHub Actions

### judgment-day
- Launches two independent blind judge sub-agents simultaneously
- Synthesizes their findings and applies fixes
- Re-judges until both pass or escalates after 2 iterations

### go-testing
- Use table-driven tests for multiple test cases
- Use `teatest` for Bubbletea TUI testing with `teatest.RunProgram`
- Use golden file testing with `testdata/` directory
- Keep tests close to implementation (same package)
- Use descriptive test names: TestSubject_ExpectedBehavior

### skill-registry
- Scan user-level and project-level skill directories
- Skip `sdd-*`, `_shared`, and `skill-registry` directories
- Read SKILL.md files to extract compact rules (5-15 lines per skill)
- Always write `.atl/skill-registry.md` regardless of SDD mode
- Save to engram if available for cross-session persistence

## Project Conventions

| File | Path | Notes |
|------|------|-------|
| AGENTS.md | C:\Users\raype\.config\opencode\AGENTS.md | Agent rules from user config |

Read the convention files listed above for project-specific patterns and rules.