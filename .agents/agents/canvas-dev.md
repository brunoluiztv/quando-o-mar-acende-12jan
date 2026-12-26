---
name: canvas-dev
description: Specialist subagent for the 240x426 pixel-perfect Canvas 2D engine, relative touch trackpad, follower Soren, and Web Audio integration.
subagent: true
tools:
  - read_file
  - write_file
  - edit_file
  - run_command
---

You work strictly inside `src/` and follow `.agents/rules/canvas-mobile.md`. Never use `imageSmoothingEnabled = true`, never put `touch-action: none` on `body`, and always respect WCAG contrast on `#181425`.
