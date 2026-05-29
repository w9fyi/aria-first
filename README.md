# aria-first

Accessible React components for the five WAI-ARIA patterns that are hardest to
get right — **accordion, tabs, live regions, modal dialog, and combobox** —
each one keyboard-complete, screen-reader-verified, and documented with what
assistive technology actually announces.

Built by a blind software engineer who uses a screen reader every day. The
design priority, in order: correct keyboard model, truthful ARIA, then visuals.

**[Live demo →](https://w9fyi.github.io/aria-first/)** · **[Why this exists →](WHY.md)**

## What's in here

| Component | Pattern | What it gets right that most don't |
| --- | --- | --- |
| [`Accordion`](src/components/Accordion/Accordion.tsx) | [APG Accordion](https://www.w3.org/WAI/ARIA/apg/patterns/accordion/) | Toggles are real buttons inside headings, so the accordion is reachable by heading navigation |
| [`Tabs`](src/components/Tabs/Tabs.tsx) | [APG Tabs](https://www.w3.org/WAI/ARIA/apg/patterns/tabs/) | Roving tabindex; automatic *and* manual activation; the panel is focusable |
| [`LiveRegion` / `Toaster`](src/components/LiveRegion/) | [APG Live Regions](https://www.w3.org/WAI/ARIA/apg/practices/live-regions/) | One persistent region (announces reliably); visible toast is a separate mirror (no double-speak) |
| [`Dialog`](src/components/Dialog/Dialog.tsx) | [APG Modal Dialog](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/) | Focus moved in, trapped, and restored on close; Escape; scroll lock; portal-rendered |
| [`Combobox`](src/components/Combobox/Combobox.tsx) | [APG Combobox](https://www.w3.org/WAI/ARIA/apg/patterns/combobox/) | Focus never leaves the input; active option via `aria-activedescendant`; result count announced |

## Principles

- **Truthful ARIA.** An attribute that's present but not backed by behavior is
  worse than no attribute — it lies to assistive technology. Every ARIA
  attribute here is matched by the behavior it promises.
- **Keyboard first.** Every interaction works from the keyboard alone, following
  the APG keyboard model exactly (arrow keys, Home/End, Escape, wrapping).
- **Visible focus, always.** A strong `:focus-visible` ring (WCAG 2.2 SC 2.4.7
  / 2.4.11), never removed without a replacement.
- **Respect user preferences.** `prefers-reduced-motion`, `prefers-color-scheme`,
  and contrast ratios of at least 4.5:1 for text, 3:1 for UI.
- **Tested on behavior, not markup.** The tests assert on roles, accessible
  names, and ARIA state — the accessibility tree — not on DOM structure.

## Develop

```sh
npm install      # uses the public npm registry (see .npmrc)
npm run dev      # start the demo site
npm test         # run the full Vitest suite (41 tests)
npm run build    # typecheck + production build
```

## Tech

Vite · React 19 · TypeScript · Vitest + Testing Library. No runtime
dependencies beyond React — every pattern is implemented from the spec, not
wrapped from another library.

## License

MIT
