# Trunk-based workflow: see AGENTS.md. Hooks run quick checks; every live
# deployment runs fresh full validation in the release workflow.

# Port for the test server (4173 is often taken by another app on this machine).
PW_PORT ?= 4180
export PW_PORT

# Set this before Playwright starts, including its initial config compilation.
ifeq ($(shell uname -s),Darwin)
export TMPDIR := $(shell node scripts/project-temp.mjs)
ifeq ($(TMPDIR),)
$(error Cannot select a temporary directory on the checkout volume)
endif
endif

.PHONY: changed quick workflow-test check format-check lint typecheck test format e2e e2e-full release rollback verify review review-fetch

## Full static/model checks, cached per stage locally; fresh in CI.
check:
	node scripts/validate.mjs check $(ARGS)

## Validate affected topics, including their browser tests on the production build. BASE
## includes committed changes.
changed:
	node scripts/validate.mjs changed $(if $(BASE),--base $(BASE)) $(if $(TOPIC),--topic $(TOPIC)) $(ARGS)

## Affected static/model checks only (used by hooks).
quick:
	node scripts/validate.mjs quick $(if $(BASE),--base $(BASE)) $(ARGS)

## Selection/cache regression tests, no browser or build.
workflow-test:
	node --test scripts/validation-plan.test.mjs

format-check:
	npx prettier --check . --log-level warn

lint:
	npx eslint .

typecheck:
	npx svelte-kit sync
	npx svelte-check --tsconfig ./tsconfig.json --fail-on-warnings --output machine

## The model tests (plain Node, no browser).
test:
	npx playwright test -c playwright.models.config.ts

format:
	npx prettier --write .

## Smoke tests for the critical paths, on the production build under the sub-path.
e2e:
	npx playwright test --grep @smoke

## Every browser test (also run by the release workflow).
e2e-full:
	npx playwright test

## Tag main and push it: the tag runs the release workflow (checks, tests,
## deploy, live smoke test). V=v1.2.3 to choose the version (default: next patch).
release:
	scripts/release.sh $(V)

## Redeploy the release before the one that is live; TO=v1.2.3 to pick one.
rollback:
	scripts/rollback.sh $(TO)

## Follow the run started by the last release or rollback to its end (it ends with a check of
## the live site).
verify:
	scripts/verify.sh

## Review and fact-check topics through the Batch API (half price, results within
## 24 h, usually 1): make review TOPICS="entropy internet". Needs ANTHROPIC_API_KEY
## (REVIEW_ANTHROPIC_API_KEY in cloud sessions).
review:
	node --env-file-if-exists=.env --experimental-strip-types scripts/batch-review.ts submit $(TOPICS)

## Write the reviews of finished batches to docs/reviews/<slug>.md (WAIT=1 to wait).
review-fetch:
	node --env-file-if-exists=.env --experimental-strip-types scripts/batch-review.ts fetch $(if $(WAIT),--wait)
