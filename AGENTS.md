# Repository guidance

The maintainer explicitly resumed this project on 2026-12-01: status is ACTIVE.
Read the current checkpoints, compare repository branches and revisions, and
continue the documented work loop. A later explicit pause takes precedence.

See `.github/copilot-instructions.md` for mandatory documentation rules.
Start with `docs-review/RESUME.md` and `docs-review/WORK-PROGRESS.md`. `docs-review/COPILOT-TASK.md` is the historical initial task; later maintainer decisions and the current checkpoint supersede its initial approval gate.
Review and issue files in `docs-review/` are planning inputs, not production manuals.
For product findings follow `docs-review/ISSUE-MANAGEMENT.md` and keep its
synchronization ledger and the shared review registers current.
When explicitly resumed, do not stop at an intermediate status,
checkpoint or completed subtask: immediately continue with the next actionable
task. Work in safe batches, record specific blockers and continue independently.
Five-page and ten-finding batches are quality-control and checkpoint units,
not agent-run or project completion criteria. Maintain one active task list
covering every remaining workstream, update it as evidence changes, and after
each verified batch, checkpoint, commit or push, immediately start the next
feasible task. Individual GitHub, runtime or environment blockers do not end
the run; record them and continue elsewhere. Status updates are intermediate,
not final.
Each interim status update reports the current group, groups completed in this
run, remaining workstreams, the overall progress estimate with its dated
evidence basis and uncertainty, the latest commit/push, and the next group.
Keep the complete task list active in the session todo list and mirror current
status and blockers in `docs-review/RESUME.md` and `WORK-PROGRESS.md`.
Before ending, check outstanding issue review, synchronization, tools, tests and
manual pages; stop only when complete or a concrete session limit prevents more
work. Record the precise next action and limit in the checkpoint.
Ordinary GitHub Issues and labels are authorized; apply the existing private
security-reporting and deduplication rules.
The maintainer explicitly authorizes ongoing narrow commits and pushes for
verified, task-owned documentation-review work on approved existing branches.
Do not include unrelated work, force-push, merge, deploy, publish documentation,
or modify external test sites.

## Permanent quality requirements (maintainer, 2026-11-25)

- The project is **ACTIVE** following the explicit 2026-12-01 resume. Repeatedly select an unfinished actionable task, perform and verify it, update relevant Issues and registers, checkpoint actual progress, commit and push only the verified task-owned changes, then immediately start the next. A later explicit pause takes precedence.
- Review each page individually: read the whole page; read its XML forms, controllers, models, views, helpers and libraries; check language strings, real field names, defaults and dependencies; compare with the implementation; improve concretely or record why no change is needed. Never approve a page from an automated check, earlier status or existing register.
- Record per page in `docs-review/SOURCE-REVIEW-REGISTER.csv` only work actually done: path, Core revision, source files, classes/methods, verified functions, gaps, improvements, limitations, quality status, runtime status, related Issues.
- Also document missing areas: configuration, plugin and module references, admin/frontend guides, workflows, troubleshooting, installation, migration, Marketplace, developer/API/event/database/release docs, Joomla 5.4/6, and review redSHOP-internal in depth.
- Review each CODE finding and each security hold individually against current source (still present, evidence, priority, fix, regression tests, other affected functions, Issue wording). Holds follow the private procedure.
- When resumed, work in groups of five pages or ten findings; after each group do quality control, update registers, save a checkpoint and immediately start the next. These group boundaries never complete the full project. Blocked runtime tests are recorded and work continues elsewhere.
- Keep: no functional Core changes, no production changes, no force-push, merge, release, deployment or publication, no overwriting of the maintainer's changes, private handling of security findings, and ongoing evidence-based checkpoints with percentage progress. Verified task-owned commits and pushes on approved existing branches are authorized; stage only task-owned files. No invented findings or artificial edits.
- Historical `complete` and `reviewed` labels in older inventories are editorial or register classifications, not approval under these individual source-review requirements. The current source-quality and runtime limitations are in `SOURCE-REVIEW-REGISTER.csv`; do not infer completion from an old label.
