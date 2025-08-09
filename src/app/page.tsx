"use client";

import { useEffect, useRef, useState } from "react";
import evaluateExpression from "./services/mathExpressions";

export default function Home() {
  type CoordinateBoundaries = {
    minX: number;
    maxX: number;
    minY: number;
    maxY: number;
  };

  type CoordinatePoint = {
    x: number;
    y: number;
  };

  type Dimensions = {
    w: number;
    h: number;
  };

  let [expression, setExpression] = useState("");
  let [error, setError] = useState(false);
  let [pairs, setPairs] = useState<number[][]>([]);
  let [sidebarWidth, setSidebarWidth] = useState(300);
  let [boundaries, setBoundaries] = useState<CoordinateBoundaries>({
    minX: -10,
    maxX: 10,
    minY: -6,
    maxY: 6,
  });
  let [canvasDimensions, setCanvasDimensions] = useState<Dimensions>({
    w: window.innerWidth - sidebarWidth,
    h: window.innerHeight,
  });

  let [origin, setOrigin] = useState<CoordinatePoint>({
    x: canvasDimensions.w / 2,
    y: canvasDimensions.h / 2,
  });

  const canvasRef = useRef<HTMLCanvasElement>(null);

  const getXAxisPosition = (): number => {
    let xAxisPosition;
    if (origin.y > canvasDimensions.h) {
      xAxisPosition = canvasDimensions.h;
    } else if (origin.y < 0) {
      xAxisPosition = 0;
    } else {
      xAxisPosition = origin.y;
    }

    return xAxisPosition;
  };

  const getYAxisPosition = (): number => {
    let yAxisPosition;
    if (origin.x > canvasDimensions.w) {
      yAxisPosition = canvasDimensions.w;
    } else if (origin.x < 0) {
      yAxisPosition = 0;
    } else {
      yAxisPosition = origin.x;
    }

    return yAxisPosition;
  };

  const getXLabelPosition = (xAxisPosition: number) => {
    if (xAxisPosition === canvasDimensions.h) {
      return xAxisPosition - 10;
    } else {
      return xAxisPosition + 10;
    }
  };

  const getYLabelPosition = (yAxisPosition: number) => {
    if (yAxisPosition === 0) {
      return yAxisPosition + 10;
    } else {
      return yAxisPosition - 10;
    }
  };

  const getXGridStartPosition = (scale: number): number => {
    if (origin.x > canvasDimensions.w) {
      return (
        origin.x -
        (Math.floor((origin.x - (canvasDimensions.w + 10)) / scale) * scale +
          scale)
      );
    } else if (origin.x < 0) {
      return origin.x + (Math.floor(-(origin.x + 10) / scale) * scale + scale);
    } else {
      return origin.x;
    }
  };

  const getYGridStartPosition = (scale: number): number => {
    if (origin.y > canvasDimensions.h) {
      return (
        origin.y -
        (Math.floor((origin.y - (canvasDimensions.h + 10)) / scale) * scale +
          scale)
      );
    } else if (origin.y < 0) {
      return origin.y - (Math.floor(-(origin.y + 10) / scale) * scale + scale);
    } else {
      return origin.y;
    }
  };

  useEffect(() => {
    window.onresize = (e) => {
      setCanvasDimensions({
        w: window.innerWidth - sidebarWidth,
        h: window.innerHeight,
      });
    };
  }, []);

  useEffect(() => {
    // perform all canvas drawing here, post mount
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d")!;
    ctx.fillStyle = "blue";

    const drawAxes = () => {
      ctx.beginPath();

      const xAxisPosition = getXAxisPosition();
      ctx.moveTo(0, xAxisPosition);
      ctx.lineTo(canvasDimensions.w, xAxisPosition);

      const yAxisPosition = getYAxisPosition();
      ctx.moveTo(yAxisPosition, 0);
      ctx.lineTo(yAxisPosition, canvasDimensions.h);

      ctx.strokeStyle = "red";
      ctx.stroke();
    };

    const drawLabels = (scale: number) => {
      ctx.fillStyle = "black";

      const xLabelPosition = getXLabelPosition(getXAxisPosition());

      // TODO: use the same technique used in drawGrid to find correct label
      // position and do apropo math based on distance from origin
      // to determine what number belongs at that line
      const xStartPosition = getXGridStartPosition(scale);
      for (let x = xStartPosition; x <= canvasDimensions.w; x += scale) {
        ctx.fillText(((x - origin.x) / scale).toString(), x, xLabelPosition);
      }
      for (let x = xStartPosition; x >= 0; x -= scale) {
        ctx.fillText(((x - origin.x) / scale).toString(), x, xLabelPosition);
      }

      const yLabelPosition = getYLabelPosition(getYAxisPosition());
      const yStartPosition = getYGridStartPosition(scale);
      for (let y = yStartPosition; y <= canvasDimensions.h; y += scale) {
        ctx.fillText(((origin.y - y) / scale).toString(), yLabelPosition, y);
      }
      for (let y = yStartPosition; y >= 0; y -= scale) {
        ctx.fillText(((origin.y - y) / scale).toString(), yLabelPosition, y);
      }
    };

    const drawGrid = (scale: number) => {
      ctx.strokeStyle = "#e0e0e0";
      ctx.beginPath();

      // scale is pixels per unit

      // vertical grid lines
      let xStartPosition = getXGridStartPosition(scale);

      for (let x = xStartPosition; x >= -10; x -= scale) {
        console.log("Drawing vert line at x =", x);
        ctx.moveTo(x, 0);
        ctx.lineTo(x, canvasDimensions.h);
      }

      for (let x = xStartPosition; x <= canvasDimensions.w + 10; x += scale) {
        console.log("Drawing vert line at x =", x);
        ctx.moveTo(x, 0);
        ctx.lineTo(x, canvasDimensions.h);
      }

      // horizontal grid lines

      let yStartPosition = getYGridStartPosition(scale);

      for (let y = yStartPosition; y >= -10; y -= scale) {
        console.log("Drawing horizontal line at y =", y);
        ctx.moveTo(0, y);
        ctx.lineTo(canvasDimensions.w, y);
      }

      for (let y = yStartPosition; y <= canvasDimensions.h + 10; y += scale) {
        console.log("Drawing horizontal line at y =", y);
        ctx.moveTo(0, y);
        ctx.lineTo(canvasDimensions.w, y);
      }

      ctx.stroke();
    };

    const drawFunction = (scale: number): void => {
      if (pairs.length === 0) return;

      ctx.fillStyle = "blue";

      for (let [x, y] of pairs) {
        // x = 1
        const xPixelPosition = x * scale + origin.x;
        const yPixelPosition = origin.y - y * scale;
        const pointRadius = 2;
        ctx.beginPath();
        ctx.arc(xPixelPosition, yPixelPosition, pointRadius, 0, 2 * Math.PI);
        ctx.fill();
        console.log("Drawing point at ", xPixelPosition, yPixelPosition);
      }
    };

    ctx.clearRect(0, 0, canvasDimensions.w, canvasDimensions.h);

    const scale = 50;
    drawGrid(scale);
    drawAxes();
    drawLabels(scale);
    drawFunction(scale);
  }, [canvasDimensions, pairs]);

  const handleRunExpression = () => {
    setError(false);

    const pairs = evaluateExpression(expression);
    if (pairs === null) {
      setError(true);
    } else {
      setPairs(pairs);
    }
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
            <button className="run-equation-btn" onClick={handleRunExpression}>
              Run
            </button>
          </div>
          {error && <div className="error">Could not evaluate expression.</div>}
        </div>
      </section>
      <canvas
        id="graphing-area"
        width={canvasDimensions.w}
        height={canvasDimensions.h}
        ref={canvasRef}
      ></canvas>
    </div>
  );
}
