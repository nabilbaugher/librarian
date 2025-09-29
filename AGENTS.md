# Librarian - Project Overview

## Goal

I want to create a new interface for reading and understanding papers, specifically AI papers. I'm building for myself, so I'll follow my initial intuitions and iterate based on whether or not it's usefule to me.

What is the current paper reading experiencee like?

- Pull up a PDF of the paper
- Either skim or read through section by section
- When I have questions, I got to gpt-5 (non-thinking) and ask (generally about concepts/terms I'm not familiar with)
- I may decide to try to reimplement the paper if feasible

What do I want it to be like?

- Smooth, natural, easily flow-inducing
- Results in full understanding of the paper such that I'm able to explain it in detail
- Perhaps I'd like practice reimplementing some papers or at least doing little exercises to verify my understanding of the technical details
- Perhaps later on I'd like to organize the papers I've read semantically (don't worry about this for now)

## How you should operate as my teammate working on this project

- First, always read through some of the codebase to get a sense of the project
- Err on the side of asking too many clarifying questions, that will get us to parity on understanding/vision faster than if we just dive in
- When I tell you to do a task that involves many steps and the individual steps can be tested without implementing it all at once, follow the pattern of testing each step individually and then combining them all together, and keep me updated so I can also test each step individually in case changes are needed
- In general, always run sanity checks/tests on the code you write before moving on to the next step

## Current Ideas

### Transformed reading experience

- Option to have the paper read to me with tunable speed
- Option to read with one word shown on the screen at a time with tunable speed (speed reading technique)
- Perhaps a nicely rendered view of the paper that's more readable than the PDF

### Transformed understanding experience

- Easily ask questions about the paper (should be pretty simple to implement just add a chat option and feed the paper in as context using gpt 5 instant with option for thinking)
- Perhaps a way to quiz myself on the paper (maybe just ask gpt to generate questions)

More ideas to come...

### Transformed vibe experience

- I call the project "librarian" and I want it to have a cool vibe that's kind of academia/library themed with like sepia tones and some serif text and stuff (more tbd let's experiment)

## Implementation details

- Frontend: nextjs/react/typescript/tailwind/pnpm
- Backend: python/fastapi
- Dependency management in python: pyproject.toml + uv sync
- Frontend UI components: shadcn/ui (Tailwind v4) with sidebar-based reading studio
- Database: none yet, no persistence needed for now, probably will use supabase
- AI: diff providers, all through openrouter
- UI Framework: tailwind (may or may not use shadcn depending on if we can achieve the desired look)
- will add more as needed

## V0 - MVP

- upload a paper - nicely render it, option to do word by word reading
