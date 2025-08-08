"use client";

import { Ref, useEffect, useRef, useState } from "react";

export default function Home() {
  type GraphDimensions = {
    minX: number;
    maxX: number;
    minY: number;
    maxY: number;
  };

  type Origin = {
    x: number;
    y: number;
  };

  let [expression, setExpression] = useState("");
  let [error, setError] = useState(false);
  let [pairs, setPairs] = useState<number[][]>([]);
  let [sidebarWidth, setSidebarWidth] = useState(300);
  let [dimensions, setDimensions] = useState<GraphDimensions>({
    minX: -10,
    maxX: 10,
    minY: -6,
    maxY: 6,
  });
  const canvasRef = useRef<HTMLCanvasElement>(null);

  let [canvasWidth, setCanvasWidth] = useState(
    window.innerWidth - sidebarWidth
  );
  let [canvasHeight, setCanvasHeight] = useState(window.innerHeight);
  let [origin, setOrigin] = useState<Origin>({
    x: canvasWidth + 1000,
    y: canvasHeight,
  });

  const getXAxisPosition = (): number => {
    let xAxisPosition;
    if (origin.y > canvasHeight) {
      xAxisPosition = canvasHeight;
    } else if (origin.y < 0) {
      xAxisPosition = 0;
    } else {
      xAxisPosition = origin.y;
    }

    return xAxisPosition;
  };

  const getYAxisPosition = (): number => {
    let yAxisPosition;
    if (origin.x > canvasWidth) {
      yAxisPosition = canvasWidth;
    } else if (origin.y < 0) {
      yAxisPosition = 0;
    } else {
      yAxisPosition = origin.x;
    }

    return yAxisPosition;
  };

  useEffect(() => {
    window.onresize = (e) => {
      setCanvasWidth(window.innerWidth - sidebarWidth);
      setCanvasHeight(window.innerHeight);
    };
  }, []);

  useEffect(() => {
    // perform all canvas drawing here, post mount
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d")!;
    ctx.fillStyle = "blue";

    const drawAxes = () => {
      ctx.beginPath();

      // x-axis
      const xAxisPosition = getXAxisPosition();

      ctx.moveTo(0, xAxisPosition);
      ctx.lineTo(canvasWidth, xAxisPosition);

      const yAxisPosition = getYAxisPosition();
      ctx.moveTo(yAxisPosition, 0);
      ctx.lineTo(yAxisPosition, canvasHeight);
      ctx.strokeStyle = "black";
      ctx.stroke();
    };

    const drawLabels = (scale: number) => {
      ctx.fillStyle = "black";

      const xAxisPosition = getXAxisPosition();
      let xLabelPosition;
      if (xAxisPosition === canvasHeight) {
        xLabelPosition = xAxisPosition - 10;
      } else {
        xLabelPosition = xAxisPosition + 10;
      }

      for (let i = -10; i <= canvasWidth; i += scale) {
        ctx.fillText(i.toString(), i, xLabelPosition);
      }

      const yAxisPosition = getYAxisPosition();
      let yLabelPosition;
      if (yAxisPosition === 0) {
        yLabelPosition = yAxisPosition + 10;
      } else {
        yLabelPosition = yAxisPosition - 10;
      }

      for (let i = -10; i <= canvasHeight; i += scale) {
        ctx.fillText(i.toString(), yLabelPosition, i);
      }
    };

    const drawGrid = (scale: number) => {
      ctx.strokeStyle = "#e0e0e0";
      ctx.beginPath();

      // scale is pixels per unit

      // vertical grid lines
      for (let x = -10; x < canvasWidth; x += scale) {
        ctx.moveTo(x, 0);
        ctx.lineTo(x, canvasHeight);
      }

      // horizontal grid lines
      for (let y = -10; y < canvasHeight; y += scale) {
        ctx.moveTo(0, y);
        ctx.lineTo(canvasWidth, y);
      }

      ctx.stroke();
    };

    ctx.clearRect(0, 0, canvasWidth, canvasHeight);

    const scale = 50;
    drawAxes();
    drawGrid(scale);
    drawLabels(scale);
  }, [canvasHeight, canvasWidth]);

  const isBalanced = (): boolean => {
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

  const identifyTokens = (): string[] => {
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

  const translateToPostfix = (): string[] => {
    const tokens: string[] = identifyTokens();

    type Operator = "+" | "-" | "*" | "/" | "(" | ")" | "**";

    const operatorDetails: {
      [operator in Operator]?: {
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
          a = stack.pop()!;
          b = stack.pop()!;
          stack.push(b - a);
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

  const evaluateExpression = () => {
    setError(false);

    if (!isBalanced()) {
      setError(true);
      return;
    }

    const postfix = translateToPostfix();
    const pairs: number[][] = [];
    for (let i = 0; i < 4; i += 0.1) {
      pairs.push([i, evaluatePostfix(postfix, i)]);
    }

    setPairs(pairs);
  };

  return (
    <div className="content-area">
      <section id="equations-sidebar" style={{ width: sidebarWidth }}>
        <div className="equation">
          <div className="equation__wrapper">
            <label className="equation-input-label" htmlFor="equation-input">
              f(x)
            </label>
            <input
              id="equation-input"
              type="text"
              onChange={(e) => setExpression(e.target.value)}
            />
            <button className="run-equation-btn" onClick={evaluateExpression}>
              Run
            </button>
          </div>
          {error && <div className="error">Could not evaluate expression.</div>}
        </div>
      </section>
      <canvas
        id="graphing-area"
        width={canvasWidth}
        height={canvasHeight}
        ref={canvasRef}
      ></canvas>
    </div>
  );
}
