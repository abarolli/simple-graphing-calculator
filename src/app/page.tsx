import Image from "next/image";

export default function Home() {
  return (
    <div className="content-area">
      <section id="equations-area">
        <label className="equation-input-label" htmlFor="equation-input">
          f(x)
        </label>
        <input id="equation-input" type="text" />
      </section>
      <canvas id="graphing-area"></canvas>
    </div>
  );
}
