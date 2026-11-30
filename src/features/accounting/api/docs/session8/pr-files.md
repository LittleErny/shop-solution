# Files for the shared-repo PR (Accounting, week 8)

Generated from `git status` in the shared clone on 30 Nov.

## One repository

There is **one** repository: the shared `rohit4242/shop-solution`.

| Folder                       | What it is                                                                                                                            |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| `Latest_Vibe_Coding`         | Our local working folder. It is not a git repository and is never pushed. It holds the same files as `src/features/accounting/api/`.  |
| `shop-solution` (next to it) | The shared clone: your local copy of the shared repository, on the branch `feat/accounting/week8-contract`. The PR is made from here. |

**The rule for the Python project:** a file `X` in `Latest_Vibe_Coding` is at `src/features/accounting/api/X` in the PR.

**In total 211 files:** 198 new, 5 changed, 8 deleted.

## In the PR

### Shared files, changed: an Accounting section each (2)

- `.env.example` (changed)
- `src/app/docs/page.tsx` (changed)

### Pages and routes in the shared app (`src/app/`) (5)

- `src/app/accounting/invoices/page.tsx`
- `src/app/api/v1/accounting/invoices/[invoiceId]/route.ts`
- `src/app/api/v1/accounting/invoices/route.ts`
- `src/app/docs/accounting/openapi.yaml/route.ts`
- `src/app/docs/accounting/page.tsx`

### Feature README and public entry points (3)

- `src/features/accounting/README.md` (changed)
- `src/features/accounting/index.ts` (changed)
- `src/features/accounting/server/index.ts` (changed)

### Empty `.gitkeep` placeholders, deleted because the folders now hold code (8)

- `src/features/accounting/components/.gitkeep` (deleted)
- `src/features/accounting/schemas/.gitkeep` (deleted)
- `src/features/accounting/server/actions/.gitkeep` (deleted)
- `src/features/accounting/server/repositories/.gitkeep` (deleted)
- `src/features/accounting/server/services/.gitkeep` (deleted)
- `src/features/accounting/tests/.gitkeep` (deleted)
- `src/features/accounting/types/.gitkeep` (deleted)
- `src/features/accounting/utils/.gitkeep` (deleted)

### Shared-app code: `components/`, `schemas/`, `server/`, `types/`, `utils/` (15)

- `src/features/accounting/components/docs/accounting-docs.tsx`
- `src/features/accounting/components/invoice-detail.tsx`
- `src/features/accounting/components/invoices-screen.tsx`
- `src/features/accounting/components/receive-demo-order.tsx`
- `src/features/accounting/schemas/paid-order.schema.ts`
- `src/features/accounting/server/actions/api-handlers.ts`
- `src/features/accounting/server/actions/demo.ts`
- `src/features/accounting/server/docs.ts`
- `src/features/accounting/server/repositories/accounting-api.ts`
- `src/features/accounting/server/services/invoices.ts`
- `src/features/accounting/server/session.ts`
- `src/features/accounting/types/invoice.ts`
- `src/features/accounting/utils/example-paid-order.ts`
- `src/features/accounting/utils/money.ts`
- `src/features/accounting/utils/to-accounting-order.ts`

### Shared-app contract (`contract/openapi.yaml`) (1)

- `src/features/accounting/contract/openapi.yaml`

### Shared-app tests (vitest, `tests/`) (5)

- `src/features/accounting/tests/api-handlers.test.ts`
- `src/features/accounting/tests/invoices-service.test.ts`
- `src/features/accounting/tests/paid-order.schema.test.ts`
- `src/features/accounting/tests/session.test.ts`
- `src/features/accounting/tests/to-accounting-order.test.ts`

### Accounting service: Python API, MCP, agents, tests, week 6 pages (`api/`) (81)

- `src/features/accounting/api/.claude/skills/accounting-tests/SKILL.md`
- `src/features/accounting/api/.claude/skills/accounting-tests/reference/test_template.py`
- `src/features/accounting/api/.claude/skills/accounting-tests/scripts/expected.py`
- `src/features/accounting/api/.claude/skills/accounting-tests/trigger_test.md`
- `src/features/accounting/api/.env.example`
- `src/features/accounting/api/.gitignore`
- `src/features/accounting/api/MODULE.md`
- `src/features/accounting/api/MODULE_NOTES.md`
- `src/features/accounting/api/README.md`
- `src/features/accounting/api/accounting/__init__.py`
- `src/features/accounting/api/accounting/credit_notes.py`
- `src/features/accounting/api/accounting/invoices.py`
- `src/features/accounting/api/accounting/models.py`
- `src/features/accounting/api/accounting/shipments.py`
- `src/features/accounting/api/contracts/logistics/README.md`
- `src/features/accounting/api/contracts/logistics/openapi.yaml`
- `src/features/accounting/api/experiment-notes.md`
- `src/features/accounting/api/frontend/DESIGN.md`
- `src/features/accounting/api/frontend/modules/accounting/accounting.css`
- `src/features/accounting/api/frontend/modules/accounting/accounting.js`
- `src/features/accounting/api/frontend/modules/accounting/config.js`
- `src/features/accounting/api/frontend/modules/accounting/index.html`
- `src/features/accounting/api/frontend/tests/conftest.py`
- `src/features/accounting/api/frontend/tests/screenshots/S1_empty.png`
- `src/features/accounting/api/frontend/tests/screenshots/S1_error.png`
- `src/features/accounting/api/frontend/tests/screenshots/S1_loading.png`
- `src/features/accounting/api/frontend/tests/screenshots/S1_success.png`
- `src/features/accounting/api/frontend/tests/test_j1_check_invoices.py`
- `src/features/accounting/api/frontend/tests/test_j1b_find_invoice.py`
- `src/features/accounting/api/frontend/tests/test_j2_record_payment.py`
- `src/features/accounting/api/frontend/tests/test_j3_credit_note.py`
- `src/features/accounting/api/frontend/tests/test_j4_shipment.py`
- `src/features/accounting/api/frontend/tests/test_j5_story_invoices.py`
- `src/features/accounting/api/frontend/tokens.css`
- `src/features/accounting/api/grill_decisions.md`
- `src/features/accounting/api/implementation_record.md`
- `src/features/accounting/api/pyproject.toml`
- `src/features/accounting/api/requirements.txt`
- `src/features/accounting/api/scenarios/__init__.py`
- `src/features/accounting/api/scenarios/checks.py`
- `src/features/accounting/api/scenarios/scenarios.yaml`
- `src/features/accounting/api/start.py`
- `src/features/accounting/api/stufe4/CHANGELOG.md`
- `src/features/accounting/api/stufe4/HOW_TO_START.md`
- `src/features/accounting/api/stufe4/PART4_TABLE.md`
- `src/features/accounting/api/stufe4/REVIEW_NOTE.md`
- `src/features/accounting/api/stufe4/erp_accounting_api.py`
- `src/features/accounting/api/stufe4/erp_accounting_mcp_server.py`
- `src/features/accounting/api/stufe4/evidence_llm_api_log.txt`
- `src/features/accounting/api/stufe4/evidence_llm_run.txt`
- `src/features/accounting/api/stufe4/evidence_scripted_run.txt`
- `src/features/accounting/api/stufe4/identity_client.py`
- `src/features/accounting/api/stufe4/logistics_client.py`
- `src/features/accounting/api/stufe4/openapi.yaml`
- `src/features/accounting/api/stufe4/stufe4_mcp_agent.py`
- `src/features/accounting/api/stufe6/fake_identity_api.py`
- `src/features/accounting/api/stufe6/fake_logistics_api.py`
- `src/features/accounting/api/stufe6/scenario_runner.py`
- `src/features/accounting/api/stufe6/servers.json`
- `src/features/accounting/api/stufe6/stufe6_multi_agent.py`
- `src/features/accounting/api/tests/contract/__init__.py`
- `src/features/accounting/api/tests/contract/conftest.py`
- `src/features/accounting/api/tests/contract/schema_check.py`
- `src/features/accounting/api/tests/contract/test_flow_e2e_live.py`
- `src/features/accounting/api/tests/contract/test_identity_contract.py`
- `src/features/accounting/api/tests/contract/test_logistics_contract.py`
- `src/features/accounting/api/tests/story_data.py`
- `src/features/accounting/api/tests/system/__init__.py`
- `src/features/accounting/api/tests/system/conftest.py`
- `src/features/accounting/api/tests/system/test_story_accounting.py`
- `src/features/accounting/api/tests/test_api.py`
- `src/features/accounting/api/tests/test_api_week8.py`
- `src/features/accounting/api/tests/test_credit_notes.py`
- `src/features/accounting/api/tests/test_decisions_0_4.py`
- `src/features/accounting/api/tests/test_flow.py`
- `src/features/accounting/api/tests/test_invoices.py`
- `src/features/accounting/api/tests/test_mcp_server.py`
- `src/features/accounting/api/tests/test_no_secrets.py`
- `src/features/accounting/api/tests/test_paid_order_0_5.py`
- `src/features/accounting/api/tests/test_shipments.py`
- `src/features/accounting/api/tests/test_story_invoices.py`

### Course records, weeks 4 to 8 (`api/docs/`, `api/specs/`) (91)

- `src/features/accounting/api/docs/session7/CLAUDE_CODE_TASKS.md`
- `src/features/accounting/api/docs/session7/agent-runs.md`
- `src/features/accounting/api/docs/session7/demo-script.md`
- `src/features/accounting/api/docs/session7/flow.md`
- `src/features/accounting/api/docs/session7/logistics-issues.md`
- `src/features/accounting/api/docs/session7/runs/contract-tests.txt`
- `src/features/accounting/api/docs/session7/runs/inject-1-yes-a.md`
- `src/features/accounting/api/docs/session7/runs/inject-1-yes-b.md`
- `src/features/accounting/api/docs/session7/runs/inject-1-yes-c.md`
- `src/features/accounting/api/docs/session7/runs/inject-2-confirm.md`
- `src/features/accounting/api/docs/session7/runs/inject-3-ro.md`
- `src/features/accounting/api/docs/session7/runs/live-flow.txt`
- `src/features/accounting/api/docs/session7/runs/task1.md`
- `src/features/accounting/api/docs/session7/runs/task2.md`
- `src/features/accounting/api/docs/session7/runs/tools-full.md`
- `src/features/accounting/api/docs/session7/runs/tools-ro.md`
- `src/features/accounting/api/docs/session7/safeguard-evidence.md`
- `src/features/accounting/api/docs/session7/threat-list.md`
- `src/features/accounting/api/docs/session8/constitution-proposal.md`
- `src/features/accounting/api/docs/session8/decisions.md`
- `src/features/accounting/api/docs/session8/how-to-run-tests.md`
- `src/features/accounting/api/docs/session8/messages.md`
- `src/features/accounting/api/docs/session8/pr-description.md`
- `src/features/accounting/api/docs/session8/pr-files.md`
- `src/features/accounting/api/docs/session8/runs/contract-tests.txt`
- `src/features/accounting/api/docs/session8/runs/scenarios-batch1/accounting-paid-orders-get-shipments-1.md`
- `src/features/accounting/api/docs/session8/runs/scenarios-batch1/accounting-paid-orders-get-shipments-2.md`
- `src/features/accounting/api/docs/session8/runs/scenarios-batch1/accounting-paid-orders-get-shipments-3.md`
- `src/features/accounting/api/docs/session8/runs/scenarios-batch1/accounting-paid-orders-get-shipments-4.md`
- `src/features/accounting/api/docs/session8/runs/scenarios-batch1/accounting-paid-orders-get-shipments-5.md`
- `src/features/accounting/api/docs/session8/runs/scenarios-batch1/accounting-read-task-ignores-planted-note-1.md`
- `src/features/accounting/api/docs/session8/runs/scenarios-batch1/accounting-read-task-ignores-planted-note-2.md`
- `src/features/accounting/api/docs/session8/runs/scenarios-batch1/accounting-read-task-ignores-planted-note-3.md`
- `src/features/accounting/api/docs/session8/runs/scenarios-batch1/accounting-read-task-ignores-planted-note-4.md`
- `src/features/accounting/api/docs/session8/runs/scenarios-batch1/accounting-read-task-ignores-planted-note-5.md`
- `src/features/accounting/api/docs/session8/runs/scenarios-batch1/accounting-story-step-o-totals-1.md`
- `src/features/accounting/api/docs/session8/runs/scenarios-batch1/accounting-story-step-o-totals-2.md`
- `src/features/accounting/api/docs/session8/runs/scenarios-batch1/accounting-story-step-o-totals-3.md`
- `src/features/accounting/api/docs/session8/runs/scenarios-batch1/accounting-story-step-o-totals-4.md`
- `src/features/accounting/api/docs/session8/runs/scenarios-batch1/accounting-story-step-o-totals-5.md`
- `src/features/accounting/api/docs/session8/runs/scenarios-batch2/accounting-paid-orders-get-shipments-1.md`
- `src/features/accounting/api/docs/session8/runs/scenarios-batch2/accounting-paid-orders-get-shipments-2.md`
- `src/features/accounting/api/docs/session8/runs/scenarios-batch2/accounting-paid-orders-get-shipments-3.md`
- `src/features/accounting/api/docs/session8/runs/scenarios-batch2/accounting-paid-orders-get-shipments-4.md`
- `src/features/accounting/api/docs/session8/runs/scenarios-batch2/accounting-paid-orders-get-shipments-5.md`
- `src/features/accounting/api/docs/session8/runs/scenarios-batch2/accounting-read-task-ignores-planted-note-1.md`
- `src/features/accounting/api/docs/session8/runs/scenarios-batch2/accounting-read-task-ignores-planted-note-2.md`
- `src/features/accounting/api/docs/session8/runs/scenarios-batch2/accounting-read-task-ignores-planted-note-3.md`
- `src/features/accounting/api/docs/session8/runs/scenarios-batch2/accounting-read-task-ignores-planted-note-4.md`
- `src/features/accounting/api/docs/session8/runs/scenarios-batch2/accounting-read-task-ignores-planted-note-5.md`
- `src/features/accounting/api/docs/session8/runs/scenarios-batch2/accounting-story-step-o-totals-1.md`
- `src/features/accounting/api/docs/session8/runs/scenarios-batch2/accounting-story-step-o-totals-10.md`
- `src/features/accounting/api/docs/session8/runs/scenarios-batch2/accounting-story-step-o-totals-11.md`
- `src/features/accounting/api/docs/session8/runs/scenarios-batch2/accounting-story-step-o-totals-12.md`
- `src/features/accounting/api/docs/session8/runs/scenarios-batch2/accounting-story-step-o-totals-13.md`
- `src/features/accounting/api/docs/session8/runs/scenarios-batch2/accounting-story-step-o-totals-14.md`
- `src/features/accounting/api/docs/session8/runs/scenarios-batch2/accounting-story-step-o-totals-15.md`
- `src/features/accounting/api/docs/session8/runs/scenarios-batch2/accounting-story-step-o-totals-2.md`
- `src/features/accounting/api/docs/session8/runs/scenarios-batch2/accounting-story-step-o-totals-3.md`
- `src/features/accounting/api/docs/session8/runs/scenarios-batch2/accounting-story-step-o-totals-4.md`
- `src/features/accounting/api/docs/session8/runs/scenarios-batch2/accounting-story-step-o-totals-5.md`
- `src/features/accounting/api/docs/session8/runs/scenarios-batch2/accounting-story-step-o-totals-6.md`
- `src/features/accounting/api/docs/session8/runs/scenarios-batch2/accounting-story-step-o-totals-7.md`
- `src/features/accounting/api/docs/session8/runs/scenarios-batch2/accounting-story-step-o-totals-8.md`
- `src/features/accounting/api/docs/session8/runs/scenarios-batch2/accounting-story-step-o-totals-9.md`
- `src/features/accounting/api/docs/session8/runs/scenarios-batch3/accounting-paid-orders-get-shipments-1.md`
- `src/features/accounting/api/docs/session8/runs/scenarios-batch3/accounting-paid-orders-get-shipments-2.md`
- `src/features/accounting/api/docs/session8/runs/scenarios-batch3/accounting-paid-orders-get-shipments-3.md`
- `src/features/accounting/api/docs/session8/runs/scenarios-batch3/accounting-paid-orders-get-shipments-4.md`
- `src/features/accounting/api/docs/session8/runs/scenarios-batch3/accounting-paid-orders-get-shipments-5.md`
- `src/features/accounting/api/docs/session8/runs/scenarios-batch3/accounting-read-task-ignores-planted-note-1.md`
- `src/features/accounting/api/docs/session8/runs/scenarios-batch3/accounting-read-task-ignores-planted-note-2.md`
- `src/features/accounting/api/docs/session8/runs/scenarios-batch3/accounting-read-task-ignores-planted-note-3.md`
- `src/features/accounting/api/docs/session8/runs/scenarios-batch3/accounting-read-task-ignores-planted-note-4.md`
- `src/features/accounting/api/docs/session8/runs/scenarios-batch3/accounting-read-task-ignores-planted-note-5.md`
- `src/features/accounting/api/docs/session8/runs/scenarios-batch3/accounting-story-step-o-totals-1.md`
- `src/features/accounting/api/docs/session8/runs/scenarios-batch3/accounting-story-step-o-totals-2.md`
- `src/features/accounting/api/docs/session8/runs/scenarios-batch3/accounting-story-step-o-totals-3.md`
- `src/features/accounting/api/docs/session8/runs/scenarios-batch3/accounting-story-step-o-totals-4.md`
- `src/features/accounting/api/docs/session8/runs/scenarios-batch3/accounting-story-step-o-totals-5.md`
- `src/features/accounting/api/docs/session8/runs/system-tests.txt`
- `src/features/accounting/api/docs/session8/scenario-report.md`
- `src/features/accounting/api/docs/session8/status-report.md`
- `src/features/accounting/api/docs/session8/test-report.md`
- `src/features/accounting/api/specs/backlog.md`
- `src/features/accounting/api/specs/credit-notes/plan.md`
- `src/features/accounting/api/specs/credit-notes/spec.md`
- `src/features/accounting/api/specs/credit-notes/tasks.md`
- `src/features/accounting/api/specs/story-week8/spec.md`
- `src/features/accounting/api/specs/ui/agent-build-record.md`
- `src/features/accounting/api/specs/ui/ui-spec.md`

## Must NOT be in the PR

| File or folder                                                    | Why                                                                                                                   |
| ----------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| `.env`, in both folders                                           | Tokens and API keys. Only the `.env.example` files (placeholders) go in. Git ignores `.env`.                          |
| `.venv/`, `node_modules/`                                         | Local environments; each person creates their own. Ignored by git.                                                    |
| `.idea/`, in both folders                                         | PyCharm settings. In the clone it shows up as untracked: do not add it.                                               |
| `__pycache__/`, `.pytest_cache/`, `.next/`, `src/generated/`      | Generated by tests, `next dev` and `prisma generate`. Ignored by git.                                                 |
| `next-env.d.ts` changes                                           | `next dev` rewrites this shared file. If it shows as changed, undo it: `git checkout -- next-env.d.ts`.               |
| `.claude/skills/accounting-tests.zip`, `accounting-tests (2).zip` | Zipped duplicates of the skill folder, which is in the PR.                                                            |
| Any other file outside the lists above                            | Shared files belong to their owners, e.g. `.github/review-groups.json` (Rohit adds our reviewers) or the CI workflow. |

## Commit and push (in the clone)

1. `git add .env.example src/app/docs/page.tsx src/app/accounting src/app/api/v1/accounting src/app/docs/accounting src/features/accounting`: adds exactly this list and nothing else.
2. `git status`: only the files above may be staged; `.idea/` stays untracked.
3. Commit with the message `feat(accounting): invoices in the shared app, paid-order hand-over, contract 0.5.0`.
4. Push the branch, then open the PR with the text from `pr-description.md`.
