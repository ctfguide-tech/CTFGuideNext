import Head from 'next/head';
import { useEffect, useRef } from 'react';

export default function Forgot() {
  const canvasRef = useRef(null);

  useEffect(() => {
    let cancelled = false;
    let chartInstance = null;

    async function initChart() {
      const { Chart, registerables } = await import('chart.js');
      if (cancelled || !canvasRef.current) return;
      Chart.register(...registerables);
      const ctx = canvasRef.current.getContext('2d');
      if (!ctx) return;

      chartInstance = new Chart(ctx, {
        type: 'scatter',
        data: {
          datasets: [
            {
              label: 'Scatter Plot',
              data: [
                { x: 1, y: 3 },
                { x: 2, y: 5 },
                { x: 3, y: 8 },
                { x: 4, y: 4 },
                { x: 5, y: 7 },
                { x: 6, y: 2 },
                { x: 7, y: 6 },
              ],
              backgroundColor: '#3e95cd',
              borderColor: '#3e95cd',
            },
          ],
        },
        options: {
          scales: {
            x: {
              type: 'linear',
              position: 'bottom',
            },
            y: {
              type: 'linear',
              position: 'left',
            },
          },
        },
      });
    }

    initChart();
    return () => {
      cancelled = true;
      chartInstance?.destroy();
    };
  }, []);

  return (
    <>
      <Head>
        <title>CTFGuide Supaclusta</title>
      </Head>

      <div
        style={{ fontFamily: 'Poppins, sans-serif' }}
        className="px-20 py-10 mt-14 text-white"
      >
        <h1 className="text-4xl font-semibold">
          <i className="fas fa-project-diagram mr-4" aria-hidden="true"></i>
          CTFGuide <span className="text-blue-500">Supaclusta</span>
        </h1>
        <p className="text-lg">
          An internal service to visualize data because we&apos;re too lazy to learn Grafana.
        </p>

        <hr className="border-neutral-800 mt-4" />

        <label htmlFor="service-graph-select" className="text-xl mt-4 block">
          Choose a service graph
        </label>
        <select
          id="service-graph-select"
          defaultValue="terminal"
          className="mt-2 py-2 pr-10 rounded-lg bg-neutral-800 border border-neutral-800 text-white"
        >
          <option value="terminal">Terminal Infrastructure</option>
          <option value="traffic">Site Traffic</option>
          <option value="ai-load">AI Service Load</option>
          <option value="terminal-pretty">Terminal Infrastructure (pretty)</option>
        </select>

        <button type="button" className="ml-4 bg-blue-600 text-center mx-auto px-2 py-1 rounded-full">
          Render View
        </button>

        <h2 className="text-xl mt-4">Output:</h2>

        <div className="mt-4 grid grid-cols-4 gap-x-8 border px-4 py-10 border-neutral-800">
          <div>
            <h3 className="text-2xl text-center text-blue-500">Avg AI response time</h3>
            <div className="border-white bg-neutral-800 text-center px-4 text-xl py-4 mx-auto mt-2">
              11.1 seconds <span className="text-green-500">OK</span>
            </div>
          </div>

          <div>
            <h3 className="text-2xl text-center text-blue-500">Longest Hang</h3>
            <div className="border-white bg-neutral-800 text-center px-4 text-xl py-4 mx-auto mt-2">
              40 seconds <span className="text-red-500">WTF</span>
            </div>
          </div>

          <div>
            <h3 className="text-2xl text-center text-blue-500">graph testing</h3>
            <div className="border-white bg-neutral-800 text-center px-4 text-xl py-4 mx-auto mt-2">
              <canvas ref={canvasRef} id="myChart"></canvas>
            </div>
          </div>
        </div>

        <div className="mt-40">&copy; CTFGuide Corporation 2024</div>
      </div>
    </>
  );
}
