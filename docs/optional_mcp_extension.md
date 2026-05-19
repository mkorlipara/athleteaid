# Optional MCP Extension

## Intentionally not in MVP

AthleteAid ships with **direct backend service modules** consumed by the mobile REST API. There is a single client and a single backend — MCP adds operational and security surface without MVP benefit.

## When MCP might make sense

- External AI assistants need anatomy lookup or red-flag screening
- Multiple clients (web, EHR plugin, research tools) share the same capabilities
- Tool discovery and auth boundaries are product requirements

## Future MCP tools (mapping from services)

| Tool | Source module |
|------|----------------|
| `lookup_anatomy` | `anatomy_service` |
| `screen_red_flags` | `red_flag_service` |
| `retrieve_injury_context` | `retrieval_service` |
| `validate_triage_report` | `report_validator` |
| `summarize_session` | new thin wrapper over DB |

## Design note

Current services are already **tool-shaped**: pure inputs/outputs, no HTTP assumptions in core logic. Exposing MCP would wrap these functions, not rewrite triage logic.

## Do not add MCP until

There is a concrete external consumer and security review for PHI and misuse.
