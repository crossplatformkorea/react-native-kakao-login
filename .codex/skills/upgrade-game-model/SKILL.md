---
name: upgrade-game-model
description: "Run react-native-kakao-login's full upgrade pass after a new AI model ships: check the Kakao SDKs, React Native, Expo and build tools, re-read the native modules, the config plugin, the web code and the guide, prove and fix defects, repeat until two rounds are clean, then merge and release. Use when asked for upgrade-game-model, when a new model is out, or to go over the whole repository again."
---

# Upgrade Game Model

A stronger model finds defects the previous one missed. Run this once per new
model over the whole repository, not a diff. The name is shared with the
maintainer's other projects; there is no game or model code here to look for.

Finished means proven fixes, merged and released to npm, with the repository on a
clean, up-to-date `main` and no branches left over. A list of ideas is not
finished. `$loop-enhance` is the other pass: it uses the project as its users do,
at any time.

## Authority

Invocation authorizes edits, commits, one topic branch, one PR, its squash merge
when every check is green, and the npm release in section 7. Keep working through ordinary
choices and record them in the PR. These still need the maintainer:

- a change to the public API, an error code, or behavior that released apps can see,
  unless "Is It Intended?" says to fix it;
- a higher minimum version of iOS, Android, React Native or Expo, and a new major of
  the Kakao SDK;
- signing in with a real Kakao account, and keys: only the maintainer enters those;
- new issues, answers to people's issues beyond a closing note, and work that belongs
  to someone else's open PR.

## 1. Take Stock

1. `git status`, stashes and branches first. Someone may be halfway through
   something: do not delete, stash or commit work you did not make, and use a
   separate worktree when the checkout holds any. Then fetch and create a
   `chore/<kebab-case>` branch from `origin/main`.
2. Read `README.md`, `KakaoLoginExample/README.md` and the top of `CHANGELOG.md`, `.github/workflows` and the last release notes. They outrank
   this file where they disagree; then correct this file.
3. Read the previous pass: merged PRs whose body names this skill, with what they
   left open. Then open issues, open PRs, security alerts and failed runs on
   `main`. A macOS job that never got a runner is not a defect.
4. Run the checks in section 6 and keep the results. Fix what already fails first.
   A check that cannot run here is unverified, not passed.

## 2. Check Versions

Read the vendors' own release notes since the version in the repository. A search
summary or memory is not a source.

| What | Declared in |
| --- | --- |
| Kakao Android SDK | `android/gradle.properties`, the README |
| Kakao iOS SDK | `kakao-login.podspec`, the README |
| React Native, Kotlin, Gradle, minimum platforms | `package.json`, `android/build.gradle`, `KakaoLoginExample` |
| Expo config plugins | `package.json`, `plugins`, and its fixtures of the app files of each Expo SDK |
| TypeScript, Flow, ESLint, Jest | `package.json` |
| Node, GitHub Actions, CocoaPods | `.github/workflows`, `KakaoLoginExample/Gemfile` |

For each: current version, latest stable, what it breaks, and one decision.

- **Take it** when users keep their minimum versions and all checks pass. Change
  the pin, lock file, CI, examples and guides together.
- **Ask first** when it raises a user's minimum version, or is a new major of
  something users see. Prepare the migration note.
- **Hold it** when something upstream blocks it, and name the blocker beside the
  pin. Check every existing hold: the blocker may be gone.

Run `yarn outdated` and `yarn audit`, and read the Dependabot alerts. "Dependabot cannot
fix it" only says that a tool asks for an old range: set `resolutions` in
`package.json`, run all checks, and drop the entry when the tool asks for a fixed
version itself.

## 3. Audit

Give one independent read-only auditor each area, all at once, with the commit but
not your suspicions. Where the host has no subagents, take them one after another.

| Area | Look for |
| --- | --- |
| `android` | Calls that never settle, a destroyed activity, threads, null fields, errors without a code |
| `ios` | The same, the return URL with and without a scene delegate, Swift and Objective-C apps |
| `plugins` | What `expo prebuild` writes on each supported Expo SDK, twice in a row, beside other plugins |
| `src`: types, JavaScript, web | A type that lies, arguments not passed on, web errors that are swallowed |
| `README.md`, `CHANGELOG.md`, `KakaoLoginExample` | A step or snippet that does not work as written |
| CI, tests, package shape | A test that passes with the source broken, a file missing from or not wanted in the package |

Ask for defects with proof: `file:line`, the exact steps that trigger it, the wrong
result, why no other guard prevents it, the smallest fix and the test to add. "No
defects found" is a valid result. Also ask them to break the source on purpose:
tests that still pass are too weak.

Check every finding yourself. Drop what cannot be reproduced, what the docs state
as a decision, and matters of taste. A bug in one place is usually a class:
every method, iOS and Android, web, the config plugin and the setup by hand. react-native-naver-login often has the same fault: name it in the report.

## 4. Fix

- Write the test first and see it fail on the old code. For code no test reaches,
  record what you ran instead.
- Fix the cause with the smallest change that keeps the public API. Check that a
  fix does not undo something done on purpose (`git log -S`).
- Subagents leave changes uncommitted. Read the whole diff yourself; their report
  is not proof.
- Improve as well as repair: clearer errors, shorter guides, missing tests, dead
  files removed after a search proves nothing uses them. Skip a change that nobody
  would notice.

## 5. Repeat Until Clean

After each batch rerun the checks for the touched paths and audit again with fresh
auditors, since one that saw the first version defends it. Change the angle each
round:

1. each area from the files;
2. the complete diff, only for what it removed, narrowed or broke;
3. flows: app to KakaoTalk and back, killed in between, two calls at once, logout during login, token refresh;
4. an app on the previous release with this build installed, and the oldest supported React Native;
5. the PR's own claims, each proven again at the head commit.

Stop after two consecutive full rounds with nothing to fix. Do not invent findings
to fill them.

## 6. Checks

```sh
yarn install --frozen-lockfile
yarn validate                    # lint, types, tests
yarn build
npm pack --dry-run               # compare the file list with the released one
```

Then build and launch `KakaoLoginExample` on iOS and Android as the README says.
`pod install` needs `LANG=en_US.UTF-8 LC_ALL=en_US.UTF-8`.

Then use it: launch the example on one iOS simulator and one Android emulator and press
every button. Without an account each one still has to show a result or an error on the
screen, never nothing. A real sign-in is not verified; say so.

## 7. Ship

Before the merge, in the PR:

- For a release: the version bump and `CHANGELOG.md`.
- A change to how the app leaves for KakaoTalk or comes back cannot be proven without an
  account. Do not merge it: stop at a green PR and tell the maintainer what to try on a
  real device.
- Correct this file where the run showed a wrong or missing step. What only shows
  after the merge gets a small PR of its own.

Then:

1. Open one PR and name this skill in its body, so the next pass finds it. List the
   fixes by effect on a user, the version table, and what stays unverified.
2. When the checks are green, read the review comments and fix the real ones. If
   the review bot is rate limited, say so and read the diff once more yourself.
3. Squash merge with `--delete-branch` and `--match-head-commit <sha>`. Never skip
   hooks and never turn on auto-merge.
4. When nothing changed that users install, skip the release and go to section 8.
5. Otherwise create a GitHub release with notes, whose tag has no `v`, such as `7.0.1`,
   and publish it at once: a release saved as a draft first never reaches npm.
6. Confirm it from outside: `npm view @react-native-seoul/kakao-login version`. npm can
   show the old version for several minutes: look at the log before you suspect a
   failure, and never publish twice.

## 8. Finish

1. Close your own or a bot's PRs that the merge replaced, and issues that the release
   fixed, each with a short comment that names the version. Somebody else's PR is the
   maintainer's decision.
2. Delete this pass's branch here and on GitHub. Delete another leftover branch only
   when its tip now is the head commit of its merged PR
   (`gh pr view <branch> --json state,headRefOid`). Leave every other one and name it
   in the report.
3. Stop the servers, simulators and browser tabs you started, and remove temporary
   folders and your worktree. Return to `main` and fast-forward it: `git status` is
   clean and `HEAD` equals `origin/main`. A checkout that held someone's work before
   you came stays exactly as it was; say so in the report.
4. Report in the language of the request: what got better and why it matters,
   the released version with its link, what was not verified, and what waits for a decision.

## Lessons

- **Launch the example, not only build it.** That found buttons that failed without a
  word, a README snippet that threw, and a suspended sample key.
- **setup-node 7 with `registry-url` breaks yarn 1** (`Failed to replace env in config`).
  Leave it out: npm publishes to its default registry with OIDC.
- **`.npmignore` decides what users download.** Compare `npm pack` before and after; a
  negation that starts with `**/` once put the example app into the package.
- **Issue 394 is a guess, not a diagnosis:** on Android a wrong app key or a missing scheme
  may leave `login()` waiting forever, because nothing brings the user back.
