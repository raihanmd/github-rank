---
description: Add missing tests for a file or feature
agent: build
---

Add tests for: $ARGUMENTS

Steps:

1. Read the target file completely.
2. List every public function/endpoint needing coverage.
3. Check `src/**tests**/` or neighboring specs for patterns.
4. Write tests covering happy path, error cases, and edge cases.
5. Run: `bun test $ARGUMENTS`.

Only add tests. Do not refactor the implementation file.
