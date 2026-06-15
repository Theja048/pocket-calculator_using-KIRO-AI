# Pocket Calculator with Kiro AI Guardrails

A classic 4x5 pocket calculator web application built for beginners to study clean JavaScript and Bootstrap layouts.

## 🚀 Features
* **Classic Grid Layout:** Formatted perfectly using Bootstrap's grid system.
* **Core Math Logic:** Supports addition, subtraction, multiplication, division, percentages, and $x^2$ square functionality.
* **Backspace Rule:** Includes a one-by-one character deletion feature (`⌫`).

---

## 🤖 Integrated Kiro Workspace Automation

This project is fully optimized for collaborative AI development using **Kiro**. When you open this workspace in an IDE running Kiro, the following configurations activate automatically:

1. **Steering Laws (`.kiro/steering/`):** Forces Kiro to write strictly Plain JavaScript, apply Bootstrap utility classes, and supply exactly one simple explanation comment per function.
2. **Universal Hook Guardrail (`.kiro/hooks/`):** Runs a background scan on every file save (`fileSave`). If code is accidentally truncated, deleted, or missing a beginner comment, the AI agent automatically repairs and modifies it back to standard patterns.

---

