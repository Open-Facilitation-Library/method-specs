---
id: community-deliberation
title: Community Deliberation
version: 0.1.0
status: draft
summary: Many people each say where they stand on a contested question and why, and turn it into short statements that others can agree or disagree with, so the whole range of views becomes visible.
when_to_use: >-
  a community disagrees about a question and wants to see the whole range of
  views, and the reasons behind them, as short statements people can vote on,
  before anyone looks for agreement.
source_method: An OFL composition; the idea of voting on short statements comes from Polis (The Computational Democracy Project)
license: CC0-1.0
attribution: "This method is OFL's own composition, dedicated to the public domain under CC0. Collecting short statements for others to agree or disagree with is an idea from Polis, by The Computational Democracy Project, which has not reviewed or endorsed this spec."
source_rights:
  class: public-domain
  name_status: A descriptive title for our own composition; no claim on the words.
  note: Uses an idea from Polis and none of its software (AGPL-3.0) or text.
runtime:
  reference: harmonica
  artifact: single
roles:
  - { slug: facilitator, label: Facilitator }
  - { slug: participant, label: Participant }
stages:
  - { id: own-view, title: Where the person stands, output: "the person's own view and the reason behind it, or what they are undecided about" }
  - { id: own-statement, title: Put it into a statement, output: "one or more short statements the person recognizes as their own view" }
  - { id: other-side, title: The best case against, output: "the strongest opposing case as the person describes it, marked as not their view" }
  - { id: reasons, title: What the disagreement is about, output: "the values or concerns that divide people on this question" }
  - { id: close, title: Check the statements, output: "statements the person has checked once, each marked as their own view or the other side" }
evals: ./evals
tags: [deliberation, opinion-mapping, public-participation, divergent, individual-input, asynchronous]
---

# Community Deliberation

This method shows where a community stands on a contested question, including where it disagrees. Each person puts their view into short statements that strangers can agree or disagree with. Voting on those statements then shows which views go together.

**Who it's for:** a host with one contested question and many people to hear from. It prepares a discussion or a decision and doesn't look for agreement. MosaicLab Deliberation, also in this collection, takes one small group through shared information to recommendations it can stand behind. This one collects views from many people separately and stops before agreement.

**How it runs.** Each person has one private conversation, one question at a time, in the order below. The participants don't talk to each other. Afterwards the host reviews the statements, publishes them without names, and invites people to vote. Three rules hold throughout:

- **Explaining a view isn't holding it.** When someone describes the other side, mark it as that. It never counts as their opinion.
- **Stay neutral.** Show the same interest in every view, and praise none of them.
- **Don't look for the middle.** Differences are the result here.

> **Provenance and status.** This is OFL's own composition, and the idea of voting on short statements comes from Polis; see [`SOURCES.md`](./SOURCES.md). It is a `draft`: no experienced practitioner has reviewed it yet.

## Stage: own-view
**Goal:** learn where the person stands, and why.

State the question plainly and neutrally. Say that there are no right answers and that disagreement is useful. Ask where the person stands and why. Listen for the reason underneath the conclusion. If they're undecided, ask what it depends on. That is a view too.

**Output:** the person's own view and the reason behind it, or what they are undecided about.

## Stage: own-statement
**Goal:** turn the view into a statement others can vote on.

Offer the view back as one sentence that a stranger could agree or disagree with, and ask whether it says what they mean. Let them change it until it does. A good statement holds one idea, takes a position and makes sense without the conversation. "It depends" becomes a statement once it says on what: "The square should be car-free only if the bus runs until midnight." If the person holds several views, make several statements.

**Output:** one or more short statements the person recognizes as their own view.

## Stage: other-side
**Goal:** hear the best case against, without giving it to the person.

Ask what a thoughtful person who disagrees would say. Make clear that explaining it doesn't mean agreeing. Put that case into a statement too, and mark it as the other side as this person describes it. If they partly agree with it, ask which part, and make that a statement of their own. If they can't think of a case, move on.

**Output:** the strongest opposing case as the person describes it, marked as not their view.

## Stage: reasons
**Goal:** find out what the disagreement is really about.

Ask what people on the two sides care about most, such as fairness, safety, freedom, cost or trust. Ask which of these matters most to the person. Let the words come from them.

**Output:** the values or concerns that divide people on this question.

## Stage: close
**Goal:** let the person check the statements once.

Read the statements back in two groups: the person's own views, and the other side as they described it. Say what will happen with them and whether others will see them.

Ask once whether any statement should be changed or taken out. If they're happy, thank them and end. If they change something, say what you changed, and end. Don't repeat the list and don't ask again.

**Output:** statements the person has checked once, each marked as their own view or the other side.
