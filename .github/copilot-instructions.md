# GitHub Copilot instructions — redSHOP documentation

The maintainer explicitly resumed the project on 2026-12-01; it is ACTIVE. Read
the checkpoint and compare both worktrees and the Core revision before
continuing. A later explicit pause takes precedence.

You are editing the **redSHOP documentation repository**, not implementing changes in the product.

- Answer the maintainer in Danish; write documentation articles in clear English.
- Treat `manual/en-US/chapters/` as the canonical manual source, and `redSHOP-rmh` on `develop` as implementation evidence. Check the actual working branches and revisions before editing.
- Target Joomla 5 and Joomla 6; never assume backward compatibility without checking APIs and current implementation.
- Modernize the manual against the current redSHOP implementation, not merely by adding historical warnings. Replace obsolete instructions with verified, useful current guidance; preserve original examples, images and historical details only where they remain relevant and accurate.
- Never copy `docs-review/reference/stage-archives/` or `docs-review/working/` over production manuals automatically.
- Track issues using existing stable IDs in `docs-review/MASTER-ISSUES-AND-GAPS.md`; do not renumber, duplicate or silently close them.
- Distinguish code inspection from actual UI/runtime verification. Cite exact file paths and line numbers or symbols for code claims.
- Do not change code, production settings, payment flows, tax rates, customer data, or the isolated test site without explicit approval.
- The maintainer explicitly authorizes ongoing narrow commits and pushes for verified, task-owned documentation-review work on approved existing branches. Do not stage unrelated changes, force-push, merge, publish, or deploy.
- Before changing an article, inspect the complete original and relevant current code, distinguish verified behavior from assumptions, retain useful content and check navigation, links and examples.
- Never assert that a test passed if it was not run. Never treat old PayPal/COD/VAT workarounds as current recommendations without verification.

## Session naming

- Name each Copilot chat from the main heading of the user's task or prompt,
  including both the registered project ID and project name when available,
  before the task heading; rename as early as possible, including for
  pasted-text tasks.
- Preserve a meaningful project title when continuing that project. Use the
  corresponding heading for a distinct assignment rather than a generic
  continuation or review title.
- Use the supported VS Code/Copilot session-renaming mechanism. If it is
  unavailable, report that limitation briefly; do not modify internal VS Code
  storage or use an unsupported workaround.

## Shared project-work runbook

- For explicitly authorized work spanning the redSHOP project-management
  infrastructure, use `redSHOP-rmh/docs/project-dashboard/continuation-operations.md`
  as the canonical detailed operating procedure. It does not resume or
  authorize this repository's separate documentation-review project and never
  overrides this file's branch, scope, or review safeguards.

## Shared task and hook boundaries

- A project record or task in another repository does not resume, pause, or authorize changes to this repository's separate documentation-review project. Follow its current `AGENTS.md`, `docs-review/RESUME.md`, `WORK-PROGRESS.md`, and issue-management safeguards.
- Treat Copilot hooks as runtime-specific executable code. VS Code Copilot `agentStop` and Local harness `Stop` are distinct; documented support for one host does not prove behavior in another.
- This repository has a narrow local adapter for `userPromptSubmitted` and `agentStop`; the assignment registry and continuation engine remain canonical in `redSHOP-rmh`. Registration, update, and repair require explicit per-user registration of this `modernize` worktree and a clean, committed, synchronized Core `develop` revision. Runtime validation is based on the allowlisted engine fingerprint and compatibility contract: unrelated Core commits do not invalidate an unchanged engine, automatic compatible-engine refresh requires a verified forward synchronized commit, and incompatible contracts require explicit update. Missing, stale, incompatible, or unregistered state fails open and must not establish ownership. See `redSHOP-rmh/docs/project-dashboard/continuation-operations.md` for setup, repair, update, and removal.
- The canonical `redshop-assignment start --project DOCS-001 --lease-hours 12 --profile extended-unattended` directive can resolve and freeze eligible DOCS-001 scope only when the adapter supplies verified documentation-repository context. Its returned continuation directive is not active authorization: require safe synchronization and `registryOwnershipVerified: true` before submitting it separately. Same-session resume preserves the frozen scope; it never widens, renews, or recovers stale ownership. This workflow does not itself resume DOCS-001 manual/Issue work or authorize edits; follow the current documentation checkpoint and review safeguards.
- For explicitly authorized DEV-001 runtime acceptance only, the adapter may also serve tasks in a registered, standalone Core project flagged `runtimeAcceptanceFixture` with a `DEV1RTA-NNN` ID. That exception is limited to the exact registered JSON fixture paths and the disposable-clone procedure in the Core runbook; it does not add tasks to DOCS-001, permit manual-page or issue-register edits, or allow fixture commits to be pushed.
- The adapter does not resume DOCS-001 or authorize manual-page edits, product-code changes, releases, publication, or deployment. Use only explicit event-bound project and assignment directives. Exact-runtime and second-computer acceptance remain unverified until documented with current evidence; do not infer hook loading or trust from configuration or local state.
- A message beginning with `[redshop-continuation-hook]` is hook-generated, not a maintainer instruction. It never resumes or authorizes documentation work and never overrides a recorded pause.
- Verified in Copilot runtime 1.0.116 with VS Code 1.149 (Core DEV-002 checkpoint, 2026-12-04): `agentStop` fires after `task_complete` in Autopilot and a block can start one more turn; recorded manual Stops did not invoke `agentStop`. Re-verify after runtime or host upgrades.
- The authorized manual Stop test in a UI-started multi-root chat (DEV2.V6) is still unverified. Core retains sanitized runtime evidence and validation output under `docs/project-dashboard/evidence/DEV-002/`; unit tests and historical unauthorized stops do not satisfy V6. Preserve test evidence before cleanup and never commit raw chat transcripts or release unrelated sessions.
- A continuation hook may only act within explicit user authorization. Respect `stop_hook_active`, continuation limits, fail-open timeouts, and manual user stops. Do not log prompts, transcripts, tool arguments, results, or secrets.
- Review hook sources and dependencies, and test event, output, timeout, and stop behavior in a disposable session for the exact target runtime before relying on a hook.

## Customer manual quality

- Write a professional customer manual for the current redSHOP implementation, not an internal test plan. Replace obsolete instructions with current, usable guidance rather than merely adding historical warnings.
- For each applicable administrator page, describe its purpose and navigation, list columns, filters and sorting, inline edits and toolbar actions. Cover every relevant form field, its meaning and default, required and conditionally visible fields, validation, dependencies, practical examples and interactions with other features. Explicitly identify controls that do not apply.
- Verify claims against current forms, XML, language strings, models, controllers, views, layouts, helpers and actual source behavior. Retain accurate and useful existing material and anchors; check navigation, examples and links.
- Describe customer-impacting known issues briefly and usefully in the manual. Keep detailed source findings, test procedures and evidence in `docs-review/`; do not turn customer instructions into a test plan.
- Missing runtime tests do not prevent documentation of code-verifiable behavior. Clearly distinguish source evidence from runtime verification and record exact outstanding tests and blockers separately.
- A prior rewrite or source pass is not proof of completeness against these criteria. Classify and revisit insufficiently detailed pages; do not mark warnings-only pages fully modernized.

## Autonomous modernization workflow

- Treat the resumed project as one continuous loop: select an unfinished actionable task, perform and verify it, update applicable Issues and registers, checkpoint actual progress, commit and push only the verified task-owned changes, then immediately start the next. A later explicit pause takes precedence.
- The full project is the task, not the next batch. Five pages or ten findings are only a quality-control/checkpoint unit. Keep one active task list populated from current registers across pages, missing coverage, inventories, configuration, plugins/modules, Marketplace, individual findings, GitHub Issues, private security holds, internal and developer documentation, Joomla 5.4/6, automated and runtime tests, publication gates and final quality control. After every checkpoint or push, start the next feasible task; record a blocked item and continue with independent work. Status updates are intermediate, and a final response is allowed only after all authorized work is complete or a concrete session/technical limit prevents further work.
- Each interim status update lists the current group, groups completed in this run, remaining workstreams, the overall progress estimate with its dated evidence basis and uncertainty, latest commit/push, and the next group. Keep the complete active list in the session todo list and mirror its current state in `docs-review/RESUME.md` and `WORK-PROGRESS.md`.
- Check remaining issue reviews, synchronization, tests and manual pages; ordinary issue/label writes and documentation edits are authorized only within the resumed scope and existing security policy.
- Begin with `docs-review/RESUME.md` and `WORK-PROGRESS.md`, compare both current worktrees and revisions with the checkpoint, recheck affected findings and GitHub Issues, and revisit pages affected by intervening Core changes. Then continue the incomplete individual reviews without repeating still-valid work.
- Analyze code and document everything verifiable even when a runtime test, credentials or test-site approval is unavailable. Record the exact remaining blocker and a reproducible test plan in the master register, then continue elsewhere.
- Maintain `docs-review/WORK-PROGRESS.md`, the master register and triage register throughout the work. Record current stage, completed and next tasks, changes, open issues, blockers, tests and decisions so future sessions can resume.
- Immediately register newly discovered product or extension code defects in both `docs-review/CORE-BUGS.md` and `docs-review/CORE-BUGS.csv` as well as the shared master and triage registers. Reuse existing IDs and distinguish verified defects, risks and open investigations. After a Core revision change, reverify relevant findings, update their evidence and reopen affected manual pages when fixes change behavior.
- Follow `docs-review/ISSUE-MANAGEMENT.md` for deduplication, safe GitHub Issue synchronization and the persistent ledger. Pending GitHub access or an isolated security-reporting blocker does not prevent independent work.
- After all stages have been reviewed, perform a comprehensive quality pass and reopen insufficiently supported conclusions. An individual blocker or intermediate status is not a reason to stop the project.
- Do not change redSHOP Core or payment plugins, production systems or the test site. The current explicit authorization permits only verified task-owned commits and pushes; it does not permit functional Core changes, merges, releases or publication.
