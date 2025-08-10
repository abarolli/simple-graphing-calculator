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

const isOperator = (char: string): boolean => "()**/+-".includes(char);

const identifyTokens = (expression: string): string[] => {
  const res: string[] = [];
  let num: string[] = [];

  let i = 0;
  while (i < expression.length) {
    const token = expression[i];
    if (isNum(token)) {
      num.push(token);
    } else if (token === "x") {
      if (num.length > 0) {
        res.push(num.splice(0, num.length).join(""));
        res.push("*");
      }
      res.push("x");
    } else if (isOperator(token)) {
      if (num.length > 0) res.push(num.splice(0, num.length).join(""));

      if (token === "*" && expression[i + 1] === "*") {
        res.push("**");
        i++;
      } else {
        res.push(token);
      }
    }

    i++;
  }

  if (num.length > 0) {
    res.push(num.join(""));
  }

  return res;
};

const translateToPostfix = (infixExpression: string): string[] => {
  const tokens: string[] = identifyTokens(infixExpression);

  type Operator = "+" | "-" | "*" | "/" | "(" | ")" | "**";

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
  };

  const output: string[] = [];
  const operatorStack: Operator[] = [];

  for (let token of tokens) {
    if (isNum(token) || token === "x") {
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

      case "x":
        stack.push(xArg);
        break;

      default:
        stack.push(parseInt(token));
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
  const pairs: number[][] = [];
  for (let i = from; i < to; i += step) {
    pairs.push([i, evaluatePostfix(postfix, i)]);
  }

  return pairs;
};

export default evaluateExpression;
