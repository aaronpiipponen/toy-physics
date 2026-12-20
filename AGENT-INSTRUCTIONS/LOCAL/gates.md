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

The page server on this half's port is a shared resource. Take `toy-physics-serve` before you start `serve.py`, and stop only the server process you started in this session, using the PID captured by your own start command, while you hold the lock. Start the server with its own PID captured: run `cd <worktree>` on its own line and then `python3 serve.py --port <port> > <log> 2>&1 & pid=$!`, or run `(cd <worktree> && exec python3 serve.py --port <port>) > <log> 2>&1 & pid=$!`. A `cd <worktree> && python3 serve.py --port <port> &` list runs in a subshell and `$!` is the subshell PID, so stopping it leaves `serve.py` running. After `kill "$pid"`, confirm the port no longer listens with `ss -ltn` or a failing `curl` before releasing the lock. If the port still answers, the listener is not yours: do not kill it, record its port and PID from `ss -ltnp` when visible, and report it. Never stop, kill or restart a listener you did not start. Never kill by port, by process name or with `pkill`, even when the page does not answer or a server looks stale. If the page is not served when you need it, take the lock and start your own server.

Agent-generation gate: stamp the agents in a scratch copy first, then compare.

```bash
python3 -m json.tool AGENT-INSTRUCTIONS/LOCAL/models.json >/dev/null
python3 instructions/SUBAGENTS/gen_agents.py --check
```
