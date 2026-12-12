### Local environment

The project has no runtime secrets. Machine state lives in ignored files beside the code. A test never reads a real instance file.

### Fast phase gate

For code changes, run named checks covering touched behavior and regressions, then:

```bash
node check.mjs
node --check js/main.js
python3 -m py_compile serve.py
git diff --check
```

Run `node --check` once per `js/` file. Documentation-only changes require changed-file reread plus `git diff --check`. Prose a change writes or edits follows `AGENT-INSTRUCTIONS/BUILDING/DOCUMENTATION-STYLE-GUIDE.md`. Tests follow REPO-RULES §3a; the receipt states functions added and deleted.

### Experiment gate

This project has no experiments.

### Conditional gates

| Gate             | Run when                                                                 |
| ---------------- | ------------------------------------------------------------------------ |
| Browser load     | The page, a `js/` module, the stylesheet or the server changed          |
| Agent generation | `instructions/SUBAGENTS/**`, agent model assignment or generator behavior changed |

Browser-load gate: serve the root on the port in `AGENT-INSTRUCTIONS/LOCAL/user-test.json` with `python3 serve.py --port <port>`, open the page, confirm the counters move, confirm zero console errors, and look at a screenshot at desktop width and at phone width.

Agent-generation gate: stamp the agents in a scratch copy first, then compare.

```bash
python3 -m json.tool AGENT-INSTRUCTIONS/LOCAL/models.json >/dev/null
python3 instructions/SUBAGENTS/gen_agents.py --check
```
