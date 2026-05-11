# Conceptra — File Structure & Setup

## Files to replace/create in your VS Code project

```
conceptual/
└── app/
    ├── page.tsx                        ← REPLACE (new homepage)
    ├── layout.tsx                      ← REPLACE (updated title)
    ├── globals.css                     ← keep as is
    ├── api/
    │   └── chat/
    │       └── route.ts                ← REPLACE (updated API)
    ├── learn/
    │   └── [slug]/
    │       └── page.tsx                ← CREATE NEW
    └── python/
        └── page.tsx                    ← CREATE NEW
```

## Step-by-step setup

1. Replace app/page.tsx with the new page.tsx
2. Replace app/layout.tsx with the new layout.tsx  
3. Replace app/api/chat/route.ts with the new route.ts
4. Create folder: app/learn/[slug]/  then add page.tsx inside
5. Create folder: app/python/  then add page.tsx inside
6. Run: npm run dev
7. Open: localhost:3000

## What each file does

- app/page.tsx → Homepage with concept cards grouped by difficulty
- app/layout.tsx → Site title and metadata
- app/api/chat/route.ts → AI backend (token-optimized, supports custom system prompts)
- app/learn/[slug]/page.tsx → Guided learning page for each concept
- app/python/page.tsx → Python Lab with interactive lessons

## Routes

- / → Homepage
- /learn/ai-basics → AI Basics guided learning
- /learn/machine-learning → Machine Learning guided learning
- /learn/python-basics → Python guided learning
- /learn/blockchain → Blockchain guided learning
- /learn/prompt-engineering → Prompt Engineering
- /learn/fuzzy-logic → Fuzzy Logic
- /learn/image-processing → Image Processing
- /learn/computer-vision → Computer Vision
- /learn/business-intelligence → Business Intelligence
- /learn/ai-daily-life → How AI Changes Daily Life
- /python → Python Lab

## After setup, push to GitHub

git add .
git commit -m "day3: full redesign - concept cards, guided learning, python lab"
git push
