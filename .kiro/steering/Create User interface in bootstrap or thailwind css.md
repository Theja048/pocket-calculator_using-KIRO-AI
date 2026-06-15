---
inclusion: always
---
<!------------------------------------------------------------------------------------
   Add rules to this file or a short description and have Kiro refine them for you.
   
   Learn about inclusion modes: https://kiro.dev/docs/steering/#inclusion-modes
-------------------------------------------------------------------------------------> 

#Rulesof Kiro

---
inclusion: always
---

# Frontend Coding Standards

## Core Requirements
* Always use **Plain JavaScript (Vanilla JS)**. Do not use TypeScript, React, or Vue unless explicitly asked.
* Always use **Bootstrap** for styling components, layouts, and UI elements.

---

## 1. Commenting Rules
Every single function must have exactly one clear comment directly above its definition. 

* Keep the comment simple and easy to understand for beginners.
* Explain **what** the function does in one sentence.

### Good Example:
```javascript
// This function adds two numbers together and returns the total
function addNumbers(a, b) {
    return a + b;
}