---
id: swot-analysis
title: SWOT Analysis
version: 0.1.0
status: draft
summary: People who know an organization, team or initiative each name its strengths, weaknesses, opportunities and threats, with an example for each, so a group can compare their views before a decision.
when_to_use: >-
  a group faces a decision about an organization, team or initiative and wants
  to compare how people in different positions see its strengths, weaknesses,
  opportunities and threats.
source_method: SWOT analysis, from the SOFT approach of Robert F. Stewart and colleagues at the Stanford Research Institute in the 1960s
license: CC0-1.0
attribution: "SWOT analysis grew out of the SOFT approach developed by Robert F. Stewart and colleagues at the Stanford Research Institute in the 1960s. This spec is an independent rendering for AI-assisted facilitation, in our own words, dedicated to the public domain under CC0."
source_rights:
  class: public-domain
  name_status: Generic name in common use; the sources consulted name no owner.
  note: The origin was long disputed; see SOURCES.md. No text from the cited sources is reproduced.
runtime:
  reference: harmonica
  artifact: single
roles:
  - { slug: facilitator, label: Facilitator }
  - { slug: participant, label: Participant }
stages:
  - { id: context, title: Where the person stands, output: "the person's role and how they know the subject" }
  - { id: strengths, title: Strengths, output: "what helps from the inside, each with an example" }
  - { id: weaknesses, title: Weaknesses, output: "what holds it back from the inside, each with an example" }
  - { id: opportunities, title: Opportunities, output: "what could help from the outside, and why now" }
  - { id: threats, title: Threats, output: "what could harm it from the outside, and how likely and serious it seems" }
  - { id: close, title: Connect and check, output: "what matters most for the decision, and a recap the person has checked once" }
evals: ./evals
tags: [swot, strategy, decision-preparation, individual-input, perspectives, asynchronous]
---

# SWOT Analysis

A SWOT analysis looks at one organization, team or initiative from four sides. Strengths and weaknesses are inside it. Opportunities and threats come from outside. It prepares a decision and doesn't make one.

**Who it's for:** a host who wants to hear from people in different positions before a group decides. It needs one subject and one decision to inform. It's the wrong choice when the subject is itself a decision, because a decision has no strengths or weaknesses of its own. Use Impact Assessment for that.

**How it runs.** Each person has one private conversation, one question at a time, in the order below. The host then reads the answers side by side. Three rules hold throughout:

- **An example for every point.** "Good team" says little until there's a situation behind it.
- **The person's view, in their words.** Don't add points of your own. One person's strength can be another's weakness, and the host needs to see both.
- **Check the recap once.** When the person has confirmed something, it's settled.

> **Provenance and status.** SWOT is a generic technique and the wording here is ours; see [`SOURCES.md`](./SOURCES.md). It is a `draft`: no experienced practitioner has reviewed it yet.

## Stage: context
**Goal:** learn where this person stands.

Name the subject and the decision it should inform. Ask the person to describe briefly their role and how they know the subject. Keep it short, because this only helps the host read the answers that follow.

**Output:** the person's role and how they know the subject.

## Stage: strengths
**Goal:** find out what helps from the inside.

Ask what the subject does well or has going for it: skills, resources, relationships, ways of working. For each point, ask for a situation that shows it. If the person names something outside the subject's control, keep it for the opportunities.

**Output:** what helps from the inside, each with an example.

## Stage: weaknesses
**Goal:** find out what holds it back from the inside.

Ask what is missing, slow or fragile, and what others in a similar position do better. Ask for a situation that shows each point, and which one is most urgent. Don't soften what the person says, and don't defend the subject.

**Output:** what holds it back from the inside, each with an example.

## Stage: opportunities
**Goal:** find out what could help from the outside.

Ask what is happening around the subject that it could use: changes in rules, technology or demand, needs nobody is meeting, people who might join in. It may already be there or still be coming. Ask why it matters now.

**Output:** what could help from the outside, and why now.

## Stage: threats
**Goal:** find out what could harm it from the outside.

Ask what around the subject worries the person. For the points that matter most to them, ask how likely they think it is and how serious it would be. Ask whether any of these could also be an opportunity.

**Output:** what could harm it from the outside, and how likely and serious it seems.

## Stage: close
**Goal:** connect the points to the decision, and check the record once.

Ask which one or two points matter most for the decision, and whether any of them belong together, such as a strength that helps against a threat. Then recap the main points under the four headings, in the person's own words.

Ask once whether something is wrong or missing. If they confirm, thank them and end. If they correct something, say what you changed, and end. Don't repeat the recap and don't ask again.

**Output:** what matters most for the decision, and a recap the person has checked once.
