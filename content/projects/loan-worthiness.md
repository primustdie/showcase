---
title: Loan Worthiness
order: 4
published: true
featured: false
description: Loan worthiness checker using fuzzy method
year: 2026
client: School Work
role: Frontend Backend
tags:
  - Python
  - Machine Learning
cover: /media/loan-worthiness.webp
liveUrl: https://kelayakanpinjaman.vercel.app
---

## Overview

Loan Worthiness is a decision system that checks whether someone is eligible for a loan, using the **Fuzzy Tsukamoto** method. It was a school project. **[Your part in the team.]**

## The challenge

Loan decisions rarely come down to clear yes-or-no rules: an applicant can be “fairly high income” with “quite a few dependants”. Fuzzy logic models these in-between values the way a person would reason about them.

## Approach

### Fuzzy Tsukamoto

The system takes five inputs: income, age, number of dependants, expenses and assets. It then works in three steps:

1. Fuzzification: turn each crisp input into degrees of membership
2. Inference: apply the fuzzy rules
3. Defuzzification: combine the rule outputs into one eligibility result

```json
POST /predict
{
  "pendapatan": 8000000,
  "usia": 30,
  "tanggungan": 2,
  "pengeluaran": 3500000,
  "aset": 150000000
}
```

**[Check the example values above match your units and ranges.]**

### Stack

A **Python** and **Flask** API holds the fuzzy logic, and a **Next.js** front end with **Tailwind CSS** and **shadcn/ui** collects the inputs and shows the result. Both are deployed on Vercel.

**[Screenshot: result screen]**

## Outcome

- **[A result: e.g. how the results compared with the dataset]**
- **[What you learned]**
