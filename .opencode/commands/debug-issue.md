---
description: Systematic debug session for a reported issue
agent: debug
---

Issue to debug: $ARGUMENTS

Start with:

1. `git log --oneline -10`
2. Search the codebase for the error string or affected function.
3. Trace the call chain from the entry point.

Do NOT fix anything. Output a debug report with root cause + proposed fix.
