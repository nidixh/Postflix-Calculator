# Postfix++ Calculator

A stack-based interpreter for evaluating **Postfix (Reverse Polish Notation)** arithmetic expressions with extended features such as **variables, constants, functions, and error handling**.  
Implemented in **JavaScript (Node.js)** as part of my Algorithms & Data Structures coursework.

---

## Features

- **Postfix Expression Evaluation**  
  Supports standard operators: `+ - * / ^ %`

- **Variables (A–Z)**  
  Assign values with `=` operator:  
  ```text
  A 5 =
  B 3 =
  A B *
  ```

- **Mathematical Constants**  
  - `PI` → 3.141592653589793  
  - `E` → 2.718281828459045  

- **Unary Functions**  
  Includes advanced math functions:  
  ```
  SIN, COS, TAN
  SINH, COSH, TANH
  EXP, LN, LOG
  FLOOR, CEIL, ROUND
  SQRT, CBRT
  ! (factorial)
  ```

- **Interactive REPL (Read–Eval–Print Loop)**  
  - `HELP` → show instructions  
  - `VARS` → list all saved variables  
  - `EXIT` → quit the calculator  

- **Error Handling**  
  - Invalid tokens  
  - Division/modulo by zero  
  - Undefined variables  
  - Stack underflow  

---

## Project Structure

```
Postfix-Calculator/
│── calculator.js   # Main implementation
│── README.md       # Project documentation
```

---

## How to Run

1. Clone the repository:
   ```bash
   git clone https://github.com/Nidixh/Postfix-Calculator.git
   cd Postfix-Calculator
   ```

2. Run with Node.js:
   ```bash
   node calculator.js
   ```

3. Example session:
   ```text
   🎉 Welcome to Postfix++ Calculator! 🎉
   Type HELP for instructions, or EXIT to quit.

   > A 5 =
   > B 2 =
   > A B *
   10
   > 9 SQRT
   3
   > VARS
   { A: 5, B: 2 }
   > EXIT
   Goodbye!
   ```

---

## Background

This project is based on the **Postfix++ language**, an extension of postfix (Reverse Polish Notation) designed for learning algorithms and data structures.  
It demonstrates the use of:

- **Stack** for expression evaluation  
- **Symbol Table** for variables (A–Z)  
- **Tokenizer** for parsing user input  
- **Error handling** for robust execution  

---

## Technologies Used

- JavaScript (Node.js)
- Data Structures: Stack, Symbol Table (array-based)
- Algorithms: Tokenization, Postfix evaluation  

---

## License

This project is for educational and portfolio purposes.  
No license has been applied, so all rights are reserved by the author.  

---

👨‍💻 Developed by **Nidixh**
