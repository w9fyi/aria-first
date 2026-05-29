# Why aria-first exists

I am a blind software engineer. I use a screen reader — VoiceOver — every
working hour of every day. I also build software with AI assistance constantly,
and I have noticed something that I think matters for anyone building AI
products: **AI assistants are confidently wrong about accessibility in a
specific, repeatable way, and almost no one is positioned to notice.**

This repository is two things at once. It is a small library of the five
WAI-ARIA patterns that are hardest to get right, each one built to be correct
and verified by ear. And it is the evidence behind an argument about how AI
systems learn accessibility — and who should be teaching them.

## The pattern I keep seeing

When you ask an AI assistant to "make this accessible," you usually get code
that **passes automated checks and fails real use.** The two are not the same
thing, and the gap between them is exactly where blind users live.

Automated accessibility tooling — axe, Lighthouse, the linters — can verify
that an attribute is *present*. It cannot verify that the attribute is *true*.
That distinction is the whole game. A few concrete examples, all of which I
have personally received from AI assistants and all of which a screen reader
exposes in seconds:

### 1. The accordion that isn't a heading

> "Here's an accessible accordion." — and the toggles are `<div onClick>` with
> `role="button"` and `aria-expanded`.

This passes most automated checks. `aria-expanded` is present, the role is set.
But the section titles are not headings, so when I navigate the page by heading
— the single most common way screen reader users move through content — the
accordion is **invisible**. I sail right past it. The fix (wrap the button in a
real `<h3>`) is in [Accordion.tsx](src/components/Accordion/Accordion.tsx), and
the reason is a sentence long, but the AI didn't include it because nothing in
its automated feedback loop punishes the omission.

### 2. The combobox that steals focus

> "Use arrow keys to move through the options."  — and the generated code moves
> DOM focus into the `<li>` elements.

The moment focus leaves the input, I can no longer type. The caret is gone. For
a sighted user testing with a mouse this looks fine; the list visibly
highlights. For me it is broken at a level that makes the control unusable. The
correct pattern keeps focus on the input forever and tracks the highlighted
option with `aria-activedescendant`
([Combobox.tsx](src/components/Combobox/Combobox.tsx)). This is the single most
common broken-combobox bug on the web, and AI reproduces it faithfully because
the broken version is *more common in its training data than the correct one.*

### 3. The toast that announces nothing

> "Add `role="alert"` to your toast and it'll be announced."

Sometimes. The failure mode is timing: if you create the element and insert the
text in the same render, many screen reader and browser pairings announce
nothing, because the live region has to exist *before* it mutates. The reliable
pattern is one persistent region that you update — not a fresh node per message
([LiveRegion.tsx](src/components/LiveRegion/LiveRegion.tsx)). You cannot
discover this from the spec. You discover it by listening, being confused, and
listening again.

### 4. The dialog that traps nothing

> "This modal is accessible — it has `role="dialog"` and `aria-modal`."

And Tab walks straight out the back of it into the page behind, and when it
closes, focus is dumped at the top of the document. `aria-modal="true"` is a
*promise* to the screen reader that the rest of the page is inert. If you don't
also trap focus and restore it on close, you've lied to the assistive
technology ([Dialog.tsx](src/components/Dialog/Dialog.tsx)).

## Why this is hard to fix from the outside

Every one of these bugs has the same shape: **the attribute is present and the
behavior is wrong.** Automated tooling checks presence. Sighted manual testing
with a mouse checks the happy visual path. The behavior that's wrong is only
exposed by *operating the thing the way I operate it* — by keyboard, by ear,
navigating by heading and landmark and live region.

That is a verification signal that is almost entirely missing from how these
models are trained and evaluated. The training data overrepresents the
plausible-looking broken version. The evaluation harnesses check for the
presence of ARIA, not its truth. And the people who could close the loop — daily
screen reader users who also write production code — are rare enough that the
signal never makes it back into the system at scale.

I am one of those people. That is the entire point of this repository.

## What I think the work actually is

If I were helping an AI lab make its model genuinely good at accessibility — not
"passes axe" good, but "a blind engineer would ship this" good — the work would
look like this:

- **Accessibility-specific evals** that test behavior, not attribute presence.
  Does the generated combobox keep focus on the input? Does the generated
  accordion expose headings? You can encode these as automated checks driven by
  the accessibility tree and simulated AT navigation — the same way the tests in
  this repo assert on roles and `aria-activedescendant` rather than on DOM
  structure.
- **Preference data from real AT users.** The reason the model prefers the
  broken combobox is that nothing in its feedback ever told it the difference.
  Someone has to be the one who can hear the difference and label it.
- **Correct reference implementations** with the *reasoning* attached, so the
  model learns not just the shape of the fix but why it matters — which is what
  the long comments in this codebase are deliberately modeling.

Every file in this repository is written the way I would want an AI assistant to
write it: correct first, and explained in terms of what a human using assistive
technology will actually experience. The
[`What a screen reader announces`](https://w9fyi.github.io/aria-first/) tables
on the demo site are there because that is the layer everyone skips — and it is
the only layer that tells you whether the thing works.

I also built the other half of this argument as a working tool:
**[a11y-fact-check](https://github.com/w9fyi/a11y-fact-check)**
([live](https://w9fyi.github.io/a11y-fact-check/)). Paste any AI-generated
accessibility answer and it asks Claude — steered by exactly the perspective
described above — whether the advice actually works for a screen-reader user, or
just looks right to an automated checker. It is an accessibility eval you can run
by hand, and a small demonstration of what putting an assistive-technology user
in the loop produces.

## Who I am

Justin Mann. I'm a totally blind software engineer in Austin, Texas. I've built
VoiceOver-first native macOS apps, accessibility instrumentation for a Node-RED
dashboard, and filed upstream accessibility fixes against open-source projects I
depend on. I build with AI every day, which means I see its accessibility blind
spots every day — from the inside, as the user who pays for them.

I would like the AI I rely on to be better at this. I think the fastest way to
make that happen is to put people who actually use assistive technology in the
loop that trains and evaluates it. This repo is my argument for that, written in
code.

— AI5OS
