# Flowspace Kanban

Modern kanban workspace built with Next.js 14, TypeScript, Tailwind CSS, and Zustand. Drag cards between lanes, surface metrics at a glance, and create new work items with a focused composer.

## 🚀 Getting Started

```bash
npm install
npm run dev
```

Visit http://localhost:3000 to explore the board locally.

## 🧠 Features

- Four-lane kanban layout with live drag-and-drop reordering
- Floating quick-create modal with column, due date, tags, and assignee fields
- Column-level card composer and inline metrics
- Fluid motion, glassmorphism UI, and keyboard-friendly controls
- Local storage persistence powered by Zustand middleware

## 🛠 Stack

- Next.js 14 (App Router) + TypeScript
- Tailwind CSS for styling
- Zustand for state management
- @hello-pangea/dnd for drag-and-drop
- Framer Motion + date-fns utilities

## 📦 Scripts

| Script        | Description                 |
| ------------- | --------------------------- |
| `npm run dev` | Start development server    |
| `npm run build` | Create production build  |
| `npm start`   | Run built app               |
| `npm run lint` | Check code quality        |

## 📄 License

Released under the MIT license.
