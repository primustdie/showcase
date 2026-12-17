---
title: Clickbait Detecktor
order: 2
published: true
featured: true
description: Website to detect clickbait potential in news headline using tensorflow
year: 2024
client: School Work
role: Frontend Backend
tags:
  - Python
  - Machine Learning
cover: /media/clickbait-detecktor.webp
liveUrl: https://clickbait-detector.vercel.app
---

## Overview

Clickbait Detector is a web app that tells you how likely an English news headline is to be clickbait. It was a group school project. **[Your part in the team: e.g. you built the frontend and the API.]**

## The challenge

Sensational headlines pull readers in with promises the article doesn’t keep. The goal was to train a model that spots them and put it behind a simple interface anyone can use.

## Approach

### The model

Headlines are processed with **NLTK** and classified by an artificial neural network built with **TensorFlow** and **scikit-learn**, trained on a labelled dataset of news headlines. **[Model details: dataset size and accuracy.]**

### The API

A **Flask** REST API serves the model. Besides prediction, it exposes the dataset, model details, the team and the technologies used, which the web app shows on its own pages.

```json
POST /predict
{
  "text": "Your headline text to be analyzed"
}
```

### The interface

A **Next.js** app styled with **Tailwind CSS** and **shadcn/ui**, animated with **Framer Motion**. You type a headline and see the prediction with its probability.

**[Screenshot: prediction result]**

## Outcome

- **[A result: e.g. model accuracy on the test set]**
- **[What you learned]**
