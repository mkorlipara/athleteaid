# Product Requirements

## Target user

Recreational and competitive athletes who want structured, educational guidance after a musculoskeletal complaint — not a replacement for clinical care.

## Problem

Athletes often lack immediate access to contextual anatomy education and red-flag awareness after injury.

## Goals

- Guided body-region selection and symptom intake
- Educational triage report with uncertainty
- Deterministic urgent red-flag escalation
- Optional photo upload (non-diagnostic in MVP)
- Session history

## Non-goals

- Medical diagnosis
- Fracture/tear/dislocation detection from text or images
- Prescription or treatment orders
- MCP or multi-client agent platform in MVP

## MVP scope

- 8 body regions, side selection, full symptom form
- Backend workflow with JSON RAG + LLM/fallback
- Expo mobile flow through result screen
- Docker local dev, CI, tests

## Success criteria

- Complete triage in iOS simulator against local API
- Golden red-flag tests pass
- Report includes required disclaimer and schema fields
- README and safety docs are clear
