---
name: agent-harness-metrics
description: Metric definitions and measurement rules for coding-agent harness monitoring. Use when implementing or auditing monitoring in an existing coding-agent harness.
---

# Agent Harness Metrics

Measure verified outcomes, failures, delays, model use, and human intervention from recorded evidence. Never rely on agent statements.

## Workflow

1. Reuse existing telemetry, storage, reports, and tests. Do not redesign the harness or change its scheduling, retry, model, or approval behavior.
2. Map existing records to the metrics below. Add only missing data.
3. Tag records with project, mission, role, phase, task, sub-agent, model, and harness revision where applicable.
4. Report a metric without evidence as unavailable. Do not infer it from agent output.

## Metrics

### Mission outcomes and interventions

- Record each mission's terminal outcome and its verification evidence.
- Verified completion rate = successful terminal missions with passing acceptance evidence for the evaluated code revision / all terminal missions.
- Include failed, handed-off, and canceled missions in the denominator.
- Count interventions by type: nudges, restarts, human escalations, gate overrides. Report interventions per terminal mission.

### Launch

- First-claim launch success = first launch claims that started / first launch claims with known results.
- Later retries must not overwrite first-attempt results.
- Classify each launch failure as infrastructure or work failure.

### Recovery

- Recovery completion rate = recovery attempts that completed successfully / recovery attempts with known results.
- Count blind retries: recovery or launch attempts against a backend already recorded as dead.
- Launch or recovery success is not mission completion.

### Controller and capacity

- Controller idle gap: time when ready work could start but the controller started nothing. Report gap seconds / elapsed mission seconds.
- Active engineering fraction = seconds spent doing work / elapsed mission seconds. Report unavailable if work cannot be separated from waiting.
- Concurrency-slot utilization = occupied slot-seconds / available slot-seconds.
- Count worktree collisions and liveness stalls.

### Tokens and cost

- Report tokens and API-equivalent cost separately for orchestrator and workers, plus orchestrator / worker ratio.
- Count token usage once per API message.
- Follow each provider's cache accounting. Do not add cached tokens twice when input totals already include them.
- Cache-hit rate = cached input tokens / total input tokens.
- Label cost as list-API-rate equivalent, not actual invoice.

### Turns and context

- Count model calls (turns) per agent session and phase.
- Context size = input tokens per model call.
- Read-only vs editing activity: share of turns that only read vs turns that edit.
- Measure text injected into context, by tool.

### Verification quality

- Record executed test counts and results. Never count a zero-test run as passing verification evidence.
- Count newly skipped tests and out-of-scope edits.
- Record whether review was independent of the agent that wrote the code.
- Verified code-citation rate = citations confirmed against the code / citations checked.

## Measurement Rules

- Treat pending results, missing evidence, and unknown measurements as not successful. Report them separately.
- Report rates with zero denominators as unavailable.
- Show numerator, denominator, and sample count for every rate.
- Compare only similar workloads.
- Never report unavailable or projected measurements as observed results.

## Output

Report:

- Each metric with value, denominator, and sample count.
- Unavailable metrics and the missing evidence.
- Changed files and remaining limitations.
