"use client";

import { useEffect, useRef, useState } from "react";
import evaluateExpression from "./services/mathExpressions";

export default function Home() {
  type CoordinateLimits = {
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
  let [sidebarWidth, setSidebarWidth] = useState(300);
  let [canvasDimensions, setCanvasDimensions] = useState<Dimensions>({
    w: window.innerWidth - sidebarWidth,
    h: window.innerHeight,
  });

  let [origin, setOrigin] = useState<CoordinatePoint>({
    x: canvasDimensions.w / 2,
    y: canvasDimensions.h / 2,
  });
  let [scale, setScale] = useState(100);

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

  const getXGridStartPosition = (): number => {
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

  const getYGridStartPosition = (): number => {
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

  const cartesianToPixel = (x: number, y: number): number[] => {
    return [x * scale + origin.x, origin.y - y * scale];
  };

  const getCoordinateLimits = (): CoordinateLimits => {
    let minX, minY, maxX, maxY;
    if (origin.x < 0) {
      minX = Math.floor(-origin.x / scale);
      maxX = Math.ceil(minX + canvasDimensions.w / scale);
    } else if (origin.x > canvasDimensions.w) {
      maxX = -Math.floor((origin.x - canvasDimensions.w) / scale);
      minX = Math.floor(maxX - canvasDimensions.w / scale);
    } else {
      minX = -Math.ceil(origin.x / scale);
      maxX = Math.ceil((canvasDimensions.w - origin.x) / scale);
    }

    // TODO: implement the above steps for y
    minY = 0;
    maxY = 0;

    return { minX, minY, maxX, maxY };
  };

  useEffect(() => {
    window.onresize = (e) => {
      setCanvasDimensions({
        w: window.innerWidth - sidebarWidth,
        h: window.innerHeight,
      });
    };

    let isMouseDown = false;
    let initialPosition: { x: number; y: number } = { x: 0, y: 0 };
    const canvas = canvasRef.current!;
    canvas.onmousedown = (e) => {
      isMouseDown = true;
      initialPosition.x = e.clientX;
      initialPosition.y = e.clientY;
    };

    canvas.onmouseup = (e) => {
      isMouseDown = false;
    };

    canvas.onmousemove = (e) => {
      if (!isMouseDown) return;

      const deltaX = e.clientX - initialPosition.x;
      const deltaY = e.clientY - initialPosition.y;
      initialPosition.x = e.clientX;
      initialPosition.y = e.clientY;
      setOrigin((current) => ({
        x: current.x + deltaX,
        y: current.y + deltaY,
      }));
    };

    canvas.onwheel = (e) => {
      setScale((current) => {
        if (e.deltaY > 0) {
          return Math.max(25, current - e.deltaY);
        } else {
          return Math.min(100, current - e.deltaY);
        }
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

      ctx.strokeStyle = "black";
      ctx.stroke();
    };

    const drawPointAt = (x: number, y: number) => {
      const [xPixelPosition, yPixelPosition] = cartesianToPixel(x, y);
      const pointRadius = 2;
      ctx.beginPath();
      ctx.arc(xPixelPosition, yPixelPosition, pointRadius, 0, 2 * Math.PI);
      ctx.fill();
    };

    const drawLabels = () => {
      ctx.fillStyle = "black";

      const xLabelPosition = getXLabelPosition(getXAxisPosition());
      const xStartPosition = getXGridStartPosition();
      for (let x = xStartPosition; x <= canvasDimensions.w; x += scale) {
        ctx.fillText(
          Math.round((x - origin.x) / scale).toString(),
          x,
          xLabelPosition
        );
      }
      for (let x = xStartPosition; x >= 0; x -= scale) {
        ctx.fillText(
          Math.round((x - origin.x) / scale).toString(),
          x,
          xLabelPosition
        );
      }

      const yLabelPosition = getYLabelPosition(getYAxisPosition());
      const yStartPosition = getYGridStartPosition();
      for (let y = yStartPosition; y <= canvasDimensions.h; y += scale) {
        ctx.fillText(
          Math.round((origin.y - y) / scale).toString(),
          yLabelPosition,
          y
        );
      }
      for (let y = yStartPosition; y >= 0; y -= scale) {
        ctx.fillText(
          Math.round((origin.y - y) / scale).toString(),
          yLabelPosition,
          y
        );
      }
    };

    const drawGrid = () => {
      ctx.strokeStyle = "#e0e0e0";
      ctx.beginPath();

      // scale is pixels per unit

      // vertical grid lines
      let xStartPosition = getXGridStartPosition();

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

      let yStartPosition = getYGridStartPosition();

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

    const drawFunction = (): void => {
      if (expression.length === 0) return;

      const { minX, maxX } = getCoordinateLimits();
      const pairs = evaluateExpression(expression, minX, maxX, 0.01);
      if (pairs === null) return;

      ctx.fillStyle = "blue";

      for (let [x, y] of pairs) {
        drawPointAt(x, y);
      }
    };

    ctx.clearRect(0, 0, canvasDimensions.w, canvasDimensions.h);

    drawGrid();
    drawAxes();
    drawLabels();
    drawFunction();
  }, [canvasDimensions, origin, scale, expression]);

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
