---
name: loop-enhance
description: "Go round react-native-kakao-login again and again, each round as a different person who depends on it (new Expo developer, bare React Native developer, user with bad luck, developer with a wrong setting, web developer), find what is broken, awkward or missing, check that it was not intended, fix its cause and prove it. Use when the user runs loop-enhance with or without a number, or asks to keep going round the library to repair and improve it. Default ten rounds."
---

# Loop Enhance (Claude Code)

The canonical workflow lives in `.codex/skills/loop-enhance/SKILL.md`. Read that file
first and follow it fully, without stopping between rounds.

Claude Code specifics:

- Look at the page or screen itself, not only its text.
- Long builds and tests run in the background while the round goes on.
- A subagent may play a round that needs fresh eyes, such as the first one. Give it
  the person and the starting page, not what you expect, and judge its findings
  yourself with "Is It Intended?" before any edit.
- Collect questions about intent in the log and the report. Do not stop the run to
  ask them.
- Before booting a simulator or emulator, look at what is already running and
  reuse it.
