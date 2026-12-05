# Hacker News Clone

A lightweight Hacker News reader built with vanilla JavaScript, Vite, and the Hacker News API proxy.

## Features

- Browse Top, New, Ask HN, and Show HN stories
- Open story details and read nested comments
- Save and remove favorites
- Persist favorites in browser local storage
- Responsive layout and accessible navigation
- Safe DOM rendering for story data and sanitized comment HTML
- Loading, empty, retry, and API error states

## Requirements

- Node.js 16 or newer
- npm

## Setup

```bash
npm install
npm run dev
```

Open the local URL printed by Vite.

## Commands

```bash
npm run dev       # Start development server
npm run build     # Create production build in dist/
npm run preview   # Preview production build
npm test          # Run unit tests
```

## Project structure

```text
components/       Reusable Story and Comment DOM components
pages/            Route-level rendering
utils/            API client, DOM helpers, sanitization and utilities
store.js          Favorites state and localStorage persistence
router.js         Hash-based client-side routing
app.js            Application entry point
```

## API

Story lists and item details are loaded from the community-maintained `node-hnapi` service. This is an external dependency; if it is unavailable, the app displays an error with a retry action.

## Notes

- Favorites are stored locally in the current browser and are not synced between devices.
- This project is a read-only reader; it does not submit stories, vote, or authenticate users.
