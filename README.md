# Glow System: a Claude skill

A Claude Code skill that gives an interface one consistent glow: a soft blue halo with a thin bright rim. It attaches to any element without changing its size, padding or layout.

![The playground page, showing the four presets on different shapes](docs/playground.png)

## Why I built it

When you ask an AI tool for a "premium glow" several times, you get several unrelated effects. I wanted my portfolio to have a single light language, so I turned the rules into a skill: which elements earn a glow, how strong it should be, and when to say no.

## What's inside

| Path | What it is |
|---|---|
| `SKILL.md` | The instructions Claude follows, including the decisions to make before adding a glow |
| `assets/glow.css` | The effect itself: four presets (`subtle`, `standard`, `prominent`, `hero`) |
| `assets/Glow.tsx`, `useGlowPointer.ts`, `glowTokens.ts` | Optional React wrapper, pointer tracking and design tokens |
| `references/` | Architecture, integration, recipes and a review checklist |
| `playground/index.html` | A test page for shapes, surfaces and states |

**Stack:** CSS, React, TypeScript, Markdown

## Use it

Copy the folder into your Claude Code skills directory:

```bash
git clone https://github.com/michael2462/claude-skill-glow-system ~/.claude/skills/glow-system
```

Then ask Claude for a glow on any element. To see the effect without Claude, open `playground/index.html` in a browser, or import `assets/glow.css` and write:

```html
<button class="glow glow--standard">Send</button>
```
