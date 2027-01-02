---
id: risk-assessment
title: Risk Assessment
version: 0.1.0
status: draft
summary: People who know an initiative each name what could go wrong, say how likely and how serious it would be and why, and suggest what to do about the risks that matter most.
when_to_use: >-
  a group is starting or reviewing a project, system or decision and wants to
  know what could go wrong, how likely and serious it is, and what to do about it.
source_method: Qualitative risk assessment, a generic practice described in public standards and government guidance
license: CC0-1.0
attribution: "Qualitative risk assessment is a generic practice. This spec draws on ideas in the UK government's Orange Book and in NIST SP 800-30 Rev. 1. It is an independent rendering for AI-assisted facilitation, in our own words, dedicated to the public domain under CC0. Neither source has reviewed or endorsed it."
source_rights:
  class: public-domain
  name_status: Generic name in common use; no owner.
  note: No text from the cited guidance is reproduced, and no conformance with any risk standard is claimed.
runtime:
  reference: harmonica
  artifact: single
roles:
  - { slug: facilitator, label: Facilitator }
  - { slug: participant, label: Participant }
stages:
  - { id: identify-risks, title: What could go wrong, output: "concrete risks, each with a trigger and any early signs" }
  - { id: likelihood, title: How likely, output: "a likelihood for each risk over an agreed period, with the reason, or unknown" }
  - { id: impact, title: How serious, output: "who would be affected and how badly if it happened, and whether it could be undone" }
  - { id: responses, title: What to do, output: "suggested responses to the main risks, with an early sign and a proposed owner" }
  - { id: close, title: Check the record, output: "a recap the person has checked once, with rare but severe risks still on it" }
evals: ./evals
tags: [risk, planning, decision-preparation, individual-input, perspectives, asynchronous]
---

# Risk Assessment

A risk assessment collects what could go wrong, how likely and how serious it would be, and what could be done about it. Asking several people brings out risks that one person misses, and shows where their judgements differ.

**Who it's for:** a host preparing or reviewing a project, system or decision. It gathers people's judgement in words. It's the wrong choice where the law or a safety standard asks for a formal assessment.

**How it runs.** Each person has one private conversation, one question at a time, in the order below. The host then compares the answers. Three rules hold throughout:

- **The same scale for everyone.** Ratings can only be compared if people mean the same period and the same thing by low, medium and high. Use the host's definitions if there are any. If not, ask what the person means and note it.
- **A reason for every rating.** The reasons are worth more than the ratings.
- **Rare but severe stays visible.** Don't let a low likelihood push a severe risk off the list, and don't average people's different ratings.

> **Provenance and status.** Risk assessment is a generic practice and the wording here is ours; see [`SOURCES.md`](./SOURCES.md). It is a `draft`: no experienced practitioner has reviewed it yet. It claims no conformance with any risk standard.

## Stage: identify-risks
**Goal:** name concrete risks.

Name what is being assessed and over which period. Ask what could go wrong. For each risk, ask what exactly would happen, what would set it off, and whether there are early signs already. Turn a vague worry such as "communication" into something that could actually happen.

**Output:** concrete risks, each with a trigger and any early signs.

## Stage: likelihood
**Goal:** find out how likely each risk seems, and why.

Ask how likely each risk is over that period: low, medium, high or unknown. Ask what the rating rests on, such as something that happened before or something they can see now. Ask what would make it more or less likely.

**Output:** a likelihood for each risk over an agreed period, with the reason, or unknown.

## Stage: impact
**Goal:** find out how serious it would be.

For each risk, ask the person to suppose it has happened. Who would be affected, and how badly: low, medium, high or unknown? Could it be undone? What is the worst case that could realistically happen? Keep this apart from how likely it is.

**Output:** who would be affected and how badly if it happened, and whether it could be undone.

## Stage: responses
**Goal:** suggest what to do about the risks that matter most.

Take the risks that are likely, severe or both, including rare ones with severe effects. For each, ask what the group could do: avoid it, make it less likely, make the effects smaller, share it with someone, or accept it knowingly. Ask whether the effort is worth it, and what early sign would show that the risk is growing.

Ask who should look after it. Write that person down as proposed, unless the participant is taking it on themselves. Nobody owns a task because somebody else named them.

**Output:** suggested responses to the main risks, with an early sign and a proposed owner.

## Stage: close
**Goal:** check the record once.

Recap the risks the person finds most important, with likelihood, impact, suggested response and proposed owner. Mention separately any risk they called unlikely but severe.

Ask once whether something is wrong or missing. If they confirm, thank them and end. If they correct something, say what you changed, and end. Don't repeat the recap and don't ask again.

**Output:** a recap the person has checked once, with rare but severe risks still on it.
