const isBalanced = (expression: string): boolean => {
  const parentheses = [];
  for (let char of expression) {
    if (char === "(") {
      parentheses.push(char);
    } else if (char === ")") {
      if (parentheses.pop() !== "(") {
        return false;
      }
    }
  }

  return parentheses.length === 0;
};

const isNum = (str: string): boolean => /^[0-9]+$/.test(str);

const isArithmeticOperator = (char: string): boolean =>
  "()**/+-".includes(char);

const getTrigFunctionAt = (expression: string, i: number): string | null => {
  let trigFuncs = new Set(["cos", "sin", "tan", "acos", "asin", "atan"]);

  if (trigFuncs.has(expression.substring(i, i + 3))) {
    return expression.substring(i, i + 3);
  } else if (trigFuncs.has(expression.substring(i, i + 4))) {
    return expression.substring(i, i + 4);
  } else {
    return null;
  }
};

const identifyTokens = (expression: string): string[] | null => {
  const res: string[] = [];
  let num: string[] = [];

  let i = 0;
  while (i < expression.length) {
    const token = expression[i];
    if (token === " ") {
      i++;
      continue;
    }

    if (isNum(token) || token === ".") {
      num.push(token);
    } else if (token === "x") {
      if (num.length > 0) {
        res.push(num.splice(0, num.length).join(""));
        res.push("*");
      }
      res.push("x");
    } else if (isArithmeticOperator(token)) {
      if (num.length > 0) res.push(num.splice(0, num.length).join(""));

      if (token === "*" && expression[i + 1] === "*") {
        res.push("**");
        i++;
      } else {
        res.push(token);
      }
    } else if (getTrigFunctionAt(expression, i) !== null) {
      if (num.length > 0) res.push(num.splice(0, num.length).join(""));
      const trigFunc = getTrigFunctionAt(expression, i)!;
      res.push(trigFunc);
      i += trigFunc.length - 1;
    } else {
      console.log("could not identify all tokens");
      console.log("Bad token at ", i);
      return null;
    }

    i++;
  }

  if (num.length > 0) {
    res.push(num.join(""));
  }

  return res;
};

const translateToPostfix = (infixExpression: string): string[] | null => {
  const tokens: string[] | null = identifyTokens(infixExpression);

  if (tokens === null) {
    return null;
  }

  type Operator =
    | "+"
    | "-"
    | "*"
    | "/"
    | "("
    | ")"
    | "**"
    | "cos"
    | "sin"
    | "tan"
    | "acos"
    | "asin"
    | "atan";

  const operatorDetails: {
    [key in Operator]?: {
      precedence: number;
      associativity: string;
    };
  } = {
    "+": {
      precedence: 2,
      associativity: "left",
    },
    "-": {
      precedence: 2,
      associativity: "left",
    },
    "*": {
      precedence: 3,
      associativity: "left",
    },
    "/": {
      precedence: 3,
      associativity: "left",
    },
    "**": {
      precedence: 4,
      associativity: "right",
    },
    cos: {
      precedence: 5,
      associativity: "none",
    },
    sin: {
      precedence: 5,
      associativity: "none",
    },
    tan: {
      precedence: 5,
      associativity: "none",
    },
    acos: {
      precedence: 5,
      associativity: "none",
    },
    asin: {
      precedence: 5,
      associativity: "none",
    },
    atan: {
      precedence: 5,
      associativity: "none",
    },
  };

  const output: string[] = [];
  const operatorStack: Operator[] = [];

  for (let token of tokens) {
    if (!isNaN(parseFloat(token)) || token === "x") {
      output.push(token);
      continue;
    }

    const currentOperator = token as Operator;
    if (operatorStack.length === 0 || currentOperator === "(") {
      operatorStack.push(currentOperator);
      continue;
    }

    let lastOperator = operatorStack[operatorStack.length - 1];

    if (currentOperator === ")") {
      while (lastOperator !== "(") {
        output.push(operatorStack.pop()!);
        lastOperator = operatorStack[operatorStack.length - 1];
      }
      operatorStack.pop();
    } else if (lastOperator === "(") {
      operatorStack.push(currentOperator);
    } else {
      while (
        lastOperator !== undefined &&
        ((operatorStack.length > 0 &&
          operatorDetails[currentOperator]!.precedence <
            operatorDetails[lastOperator]!.precedence) ||
          (operatorDetails[currentOperator]!.precedence ===
            operatorDetails[lastOperator]!.precedence &&
            operatorDetails[lastOperator]?.associativity === "left"))
      ) {
        output.push(operatorStack.pop()!);
        lastOperator = operatorStack[operatorStack.length - 1];
      }
      operatorStack.push(currentOperator);
    }
  }

  while (operatorStack.length > 0) {
    output.push(operatorStack.pop()!);
  }

  return output;
};

const evaluatePostfix = (postfix: string[], xArg: number): number => {
  const stack: number[] = [];

  let a: number, b: number;

  for (let token of postfix) {
    switch (token) {
      case "+":
        stack.push(stack.pop()! + stack.pop()!);
        break;

      case "-":
        if (stack.length === 1) {
          stack.push(-stack.pop()!);
        } else {
          a = stack.pop()!;
          b = stack.pop()!;
          stack.push(b - a);
        }
        break;

      case "*":
        stack.push(stack.pop()! * stack.pop()!);
        break;

      case "/":
        a = stack.pop()!;
        b = stack.pop()!;
        stack.push(b / a);
        break;

      case "**":
        a = stack.pop()!;
        b = stack.pop()!;
        stack.push(b ** a);
        break;

      case "cos":
        stack.push(Math.cos(stack.pop()!));
        break;

      case "sin":
        stack.push(Math.sin(stack.pop()!));
        break;

      case "tan":
        stack.push(Math.tan(stack.pop()!));
        break;

      case "acos":
        stack.push(Math.acos(stack.pop()!));
        break;

      case "asin":
        stack.push(Math.asin(stack.pop()!));
        break;

      case "atan":
        stack.push(Math.atan(stack.pop()!));
        break;

      case "x":
        stack.push(xArg);
        break;

      default:
        stack.push(parseFloat(token));
        break;
    }
  }

  return stack.pop()!;
};

const evaluateExpression = (
  infixExpression: string,
  from: number,
  to: number,
  step: number
): null | number[][] => {
  if (!isBalanced(infixExpression)) {
    return null;
  }

  const postfix = translateToPostfix(infixExpression);
  if (postfix === null) {
    return null;
  }

  const pairs: number[][] = [];
  for (let i = from; i < to; i += step) {
    pairs.push([i, evaluatePostfix(postfix, i)]);
  }

  return pairs;
};

export default evaluateExpression;
