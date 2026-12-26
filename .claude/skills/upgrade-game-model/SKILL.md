---
name: upgrade-game-model
description: "Run react-native-kakao-login's full upgrade pass after a new AI model ships: check the Kakao SDKs, React Native, Expo and build tools, re-read the native modules, the config plugin, the web code and the guide, prove and fix defects, repeat until two rounds are clean, then merge and release. Use when asked for upgrade-game-model, when a new model is out, or to go over the whole repository again."
---

# Upgrade Game Model (Claude Code)

The canonical workflow lives in `.codex/skills/upgrade-game-model/SKILL.md`. Read that file
first and follow it fully, without stopping between sections.

Claude Code specifics:

- Run each round's auditors as background subagents in one message. Continue the
  same one for a follow-up on its finding, and start fresh ones for the next round.
- Auditors share one machine: one native build at a time.
- Read vendor release notes on the vendor's own pages.
- Before booting a simulator or emulator, look at what is already running and
  reuse it.
