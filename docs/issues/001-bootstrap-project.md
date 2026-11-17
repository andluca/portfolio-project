# Bootstrap the project

## Overview
Scaffold the Next.js app with the full toolchain so every later issue lands on a working, tested, deployed base. Includes the four thin routes with the correct `lang`, self-hosted fonts, the tokens file, CI on PRs, the Vercel deploy, and a Claude Code `Stop` hook that runs typecheck and tests.

## Spec
docs/specs/spec-portfolio-v1.md — §2.1, §2.2, §2.3, §2.6, §5 phase 1

## Depends on
none. Linking the Vercel project needs André's account (one manual step).

## Mode
autonomous

## Acceptance
All four routes render with the correct `lang`. Fonts load self-hosted. CI runs on a PR. Vercel production URL is live.
General gate: lint, typecheck, test, test:e2e and build pass, and CI is green.
