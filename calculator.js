const readline = require('readline');

// Token type regular expressions
// Match integer or floating-point numbers
const numberRe = /^-?\d+(\.\d+)?$/;
// Match predefined constants PI or E
const constantRe = /^(PI|E)$/;
// Match single uppercase letters for variables
const variableRe = /^[A-Z]$/;
// Match binary operators (+ - * / ^ %) and assignment (=)
const opRe = /^[+\-*/=^%]$/;
// Match supported unary function names
const funcRe = /^(SIN|COS|TAN|SINH|COSH|TANH|EXP|LN|LOG|FLOOR|CEIL|ROUND|SQRT|CBRT|!)$/;
// Commands: HELP, VARS, EXIT
const helpRe = /^help$/i;
const varsRe = /^vars$/i;
// Only EXIT quits the application
const exitRe = /^exit$/i;

// Display the help screen with usage instructions.
function printHelp() {
  console.log(`
Postfix++ Calculator Help
-------------------------
Enter expressions in Reverse Polish Notation (operators after operands).

Examples:
  3 4 +        → 7
  A 5 = A 2 *  → (sets A to 5, then computes A*2 → 10)

Constants:
  PI  → 3.141592653589793
  E   → 2.718281828459045

Variables:
  A–Z, assign via:  A 10 =   (puts 10 into A)

Operators:
  +    add
  -    subtract
  *    multiply
  /    divide
  ^    power
  %    modulo

Functions (unary):
  SIN, COS, TAN
  SINH, COSH, TANH
  EXP, LN, LOG
  FLOOR, CEIL, ROUND
  SQRT, CBRT
  !   factorial (only non-negative integers)

Commands:
  HELP → this screen
  VARS → list all variables
  EXIT → quit the calculator
`);
}

// Tokenize a line of input: strip comments, split on whitespace,
// convert to uppercase, and validate each token.
// Throws an Error for invalid tokens.
function tokenize(line) {
  const code = line.split('//')[0].trim();
  if (!code) return [];

  return code
    .split(/\s+/)
    .map(tok => tok.toUpperCase())
    .map(token => {
      if (
        numberRe.test(token) ||
        constantRe.test(token) ||
        variableRe.test(token) ||
        opRe.test(token) ||
        funcRe.test(token)
      ) {
        return token;
      }
      throw new Error(`Invalid token: "${token}"`);
    });
}

// SymbolTable stores variable values for A–Z.
class SymbolTable {
  constructor() {
    this._vars = new Array(26);
  }

  // Assign a numeric value to a single-letter variable.
  insert(name, value) {
    this._vars[name.charCodeAt(0) - 65] = value;
  }

  // Retrieve the value of a previously assigned variable.
  // Throws an Error if the variable is undefined.
  lookup(name) {
    const val = this._vars[name.charCodeAt(0) - 65];
    if (val === undefined) {
      throw new Error(`Undefined variable: "${name}"`);
    }
    return val;
  }

  // Return an object of all defined variables and their values.
  all() {
    const result = {};
    this._vars.forEach((v, i) => {
      if (v !== undefined) {
        result[String.fromCharCode(65 + i)] = v;
      }
    });
    return result;
  }
}

// Apply a binary operator to two operands.
// Throws an Error on division or modulo by zero.
function applyOperator(a, b, op) {
  switch (op) {
    case '+': return a + b;
    case '-': return a - b;
    case '*': return a * b;
    case '/':
      if (b === 0) throw new Error('Division by zero');
      return a / b;
    case '^': return Math.pow(a, b);
    case '%':
      if (b === 0) throw new Error('Modulo by zero');
      return a % b;
    default:
      throw new Error(`Unknown operator: "${op}"`);
  }
}

// Apply a unary math function to a single operand.
// Throws an Error on invalid input (e.g., factorial of negative).
function applyFunction(x, fn) {
  switch (fn) {
    case 'SIN': return Math.sin(x);
    case 'COS': return Math.cos(x);
    case 'TAN': return Math.tan(x);
    case 'SINH': return Math.sinh(x);
    case 'COSH': return Math.cosh(x);
    case 'TANH': return Math.tanh(x);
    case 'EXP': return Math.exp(x);
    case 'LN': return Math.log(x);
    case 'LOG': return (Math.log10 ? Math.log10(x) : Math.log(x) / Math.LN10);
    case 'FLOOR': return Math.floor(x);
    case 'CEIL': return Math.ceil(x);
    case 'ROUND': return Math.round(x);
    case 'SQRT': return Math.sqrt(x);
    case 'CBRT': return (Math.cbrt ? Math.cbrt(x) : Math.pow(x, 1 / 3));
    case '!':
      if (!Number.isInteger(x) || x < 0) {
        throw new Error('Factorial only defined for non-negative integers');
      }
      let res = 1;
      for (let i = 2; i <= x; i++) res *= i;
      return res;
    default:
      throw new Error(`Unknown function: "${fn}"`);
  }
}

// Evaluate an array of postfix tokens using a stack and symbol table.
// Returns the final stack contents. Throws an Error on invalid expressions.
function evaluatePostfix(tokens, symbols) {
  const stack = [];

  for (const tok of tokens) {
    if (numberRe.test(tok)) {
      stack.push(parseFloat(tok));
    } else if (constantRe.test(tok)) {
      stack.push(tok === 'PI' ? Math.PI : Math.E);
    } else if (variableRe.test(tok)) {
      stack.push(tok);
    } else if (tok === '=') {
      if (stack.length < 2) throw new Error('Stack underflow for "="');
      const rawVal = stack.pop();
      const rawName = stack.pop();
      if (!variableRe.test(rawName)) {
        throw new Error(`Invalid assignment target: "${rawName}"`);
      }
      const val = (typeof rawVal === 'string')
        ? symbols.lookup(rawVal)
        : rawVal;
      symbols.insert(rawName, val);
    } else if (opRe.test(tok)) {
      if (stack.length < 2) throw new Error(`Stack underflow for "${tok}"`);
      const b = stack.pop();
      const a = stack.pop();
      const aval = (typeof a === 'string') ? symbols.lookup(a) : a;
      const bval = (typeof b === 'string') ? symbols.lookup(b) : b;
      stack.push(applyOperator(aval, bval, tok));
    } else if (funcRe.test(tok)) {
      if (stack.length < 1) throw new Error(`Stack underflow for "${tok}"`);
      const raw = stack.pop();
      const x = (typeof raw === 'string') ? symbols.lookup(raw) : raw;
      stack.push(applyFunction(x, tok));
    } else {
      throw new Error(`Unexpected token: "${tok}"`);
    }
  }

  return stack;
}

// Start the interactive Read–Eval–Print Loop.
function main() {
  const symbols = new SymbolTable();
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
    prompt: '> '
  });

  // Welcome message
  console.log('🎉 Welcome to Postfix++ Calculator! 🎉');
  console.log('Type HELP for instructions, or EXIT to quit.\n');

  rl.prompt();

  rl.on('line', line => {
    const input = line.trim();

    try {
      if (helpRe.test(input)) {
        printHelp();
      } else if (varsRe.test(input)) {
        console.log(symbols.all());
      } else if (exitRe.test(input)) {
        return rl.close();
      } else {
        const tokens = tokenize(line);
        if (tokens.length === 0) {
          console.log('[]');
        } else {
          const result = evaluatePostfix(tokens, symbols);
          if (result.length === 0) {
            console.log('[]');
          } else {
            if (result.length > 1) {
              console.warn(`Warning: ${result.length - 1} extra item(s) on stack.`);
            }
            const top = result[result.length - 1];
            const out = (typeof top === 'string')
              ? symbols.lookup(top)
              : top;
            console.log(out);
          }
        }
      }
    } catch (err) {
      console.error(`Error: ${err.message}`);
    }

    rl.prompt();
  });

  rl.on('close', () => {
    console.log('Goodbye!');
    process.exit(0);
  });
}

main();
