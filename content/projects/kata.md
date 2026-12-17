---
title: Kata
order: 3
published: true
featured: true
description: Kata is a premium, modern blogging and storytelling platform built for seamless content creation, discovery, and social interaction.
year: 2026
client: Personal Development
role: Frontend Backend
tags:
  - Next Js
  - Express Js
  - Javascript
cover: /media/kata.webp
liveUrl: https://kataid.vercel.app
repoUrl: https://github.com/gdapriana/kata
---

## Overview

Kata is a modern blogging and storytelling platform for writing, discovering and interacting with stories. I built the web client and the API.

## The challenge

**[Why you built it: e.g. what you wanted from a writing platform that others didn’t offer.]**

**[Screenshot: home page]**

## Approach

Kata is a monorepo with a **Next.js 16** web client (TanStack Query, Tailwind CSS, Framer Motion, shadcn/ui) and an **Express** REST API running on **Bun**, with **Prisma** and **PostgreSQL**, **Better-Auth** for authentication and **Zod** for validation. Images are stored on **Cloudinary**.

> 💡 Media stays in sync with the database: when a story or profile is deleted, its images are deleted from Cloudinary too, so no orphaned files pile up.

## Key features

### Writing

A rich-text editor built on **Tiptap**, with headings, bold, italic, underline, highlight, lists, alignment, links, quotes, code and undo/redo. Tags are typed as comma-separated text and turned into linked tags automatically, and a searchable category picker keeps choices short.

**[Screenshot: editor]**

### Discovery

Search that waits until you pause typing, so it doesn’t flood the database, and “load more” pagination that appends the next page of stories.

### Community

Profiles with editable avatars, likes, bookmarks and nested comments.

## Outcome

Kata is live at kataid.vercel.app. **[A result: e.g. users, stories published, or what comes next.]**
