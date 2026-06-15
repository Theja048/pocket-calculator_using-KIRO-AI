# Product

This is a **Simple Calculator** web application. Despite the repository being named `weather_app`, the actual product is a browser-based arithmetic calculator.

## What it does

- Accepts two finite numbers and an arithmetic operation (+, -, *, /) from the user via a web form
- Sends the inputs to a backend API (`POST /calculate`) which computes and returns the result
- Displays the result (or a descriptive error) back to the user in real time

## Key constraints

- Both operands must be finite JavaScript numbers (no Infinity, NaN, or non-numeric values)
- Division by zero (including -0) is explicitly rejected
- Results that overflow to non-finite values are rejected
- All four basic arithmetic operations are supported: addition, subtraction, multiplication, division
