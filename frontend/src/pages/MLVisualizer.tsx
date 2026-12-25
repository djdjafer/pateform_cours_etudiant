import { useEffect, useMemo, useRef, useState } from 'react'
import { Chart, registerables } from 'chart.js'

Chart.register(...registerables)

type VisualizerTab = 'kmeans' | 'svm' | 'nn'

/* ---------------- K-Means ---------------- */
interface Point {
  x: number
  y: number
}

function generatePoints(seed: number, count: number): Point[] {
  // Simple deterministic pseudo-random generator for consistent demo data
  let s = seed
  const rand = () => {
    s = (s * 1664525 + 1013904223) % 4294967296
    return s / 4294967296
  }
  return Array.from({ length: count }, () => ({
    x: Math.floor(rand() * 100) + 1,
    y: Math.floor(rand() * 100) + 1,
  }))
}

function kmeans(points: Point[], k: number, maxIter = 100) {
  if (k < 1 || points.length === 0) return { centers: [], assignments: [] }
  // Initialize centers deterministically
  const centers: Point[] = []
  const step = Math.max(1, Math.floor(points.length / k))
  for (let i = 0; i < k; i++) centers.push({ ...points[i * step] })

  let assignments = new Array(points.length).fill(0)
  for (let iter = 0; iter < maxIter; iter++) {
    // Assign points to nearest center
    assignments = points.map((p) => {
      let best = 0
      let bestDist = Infinity
      for (let i = 0; i < k; i++) {
        const d = (p.x - centers[i].x) ** 2 + (p.y - centers[i].y) ** 2
        if (d < bestDist) {
          bestDist = d
          best = i
        }
      }
      return best
    })
    // Recompute centers
    const newCenters: Point[] = []
    for (let i = 0; i < k; i++) {
      const members = points.filter((_, idx) => assignments[idx] === i)
      if (members.length === 0) {
        newCenters.push({ ...centers[i] })
        continue
      }
      newCenters.push({
        x: members.reduce((s, p) => s + p.x, 0) / members.length,
        y: members.reduce((s, p) => s + p.y, 0) / members.length,
      })
    }
    centers.splice(0, centers.length, ...newCenters)
  }
  return { centers, assignments }
}

const KMEANS_COLORS = ['#2563eb', '#dc2626', '#16a34a', '#f59e0b', '#7c3aed']

const KMeansVisualizer: React.FC = () => {
  const [k, setK] = useState(3)
  const [seed, setSeed] = useState(42)
  const chartRef = useRef<HTMLCanvasElement>(null)
  const chartInstance = useRef<Chart | null>(null)

  const points = useMemo(() => generatePoints(seed, 60), [seed])
  const { centers, assignments } = useMemo(() => kmeans(points, k), [points, k])

  useEffect(() => {
    if (!chartRef.current) return
    if (chartInstance.current) chartInstance.current.destroy()

    const datasetPoints = points.map((p, i) => ({
      x: p.x,
      y: p.y,
      color: KMEANS_COLORS[assignments[i] % KMEANS_COLORS.length],
    }))

    chartInstance.current = new Chart(chartRef.current, {
      type: 'scatter',
      data: {
        datasets: [
          {
            label: 'Points',
            data: datasetPoints.map((p) => ({ x: p.x, y: p.y })),
            pointBackgroundColor: datasetPoints.map((p) => p.color),
            pointRadius: 6,
            pointBorderColor: '#ffffff',
            pointBorderWidth: 1,
          },
          {
            label: 'Centroids',
            data: centers.map((c) => ({ x: c.x, y: c.y })),
            pointBackgroundColor: '#111827',
            pointRadius: 10,
            pointStyle: 'crossRot',
            pointBorderWidth: 2,
            pointBorderColor: '#ffffff',
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: true,
        plugins: {
          legend: { position: 'bottom' as const },
          tooltip: {
            callbacks: {
              label: (ctx) => {
                if (ctx.datasetIndex === 0) return `Point (${(ctx.parsed?.x ?? 0).toFixed(1)}, ${(ctx.parsed?.y ?? 0).toFixed(1)})`
                return `Centroid (${(ctx.parsed?.x ?? 0).toFixed(1)}, ${(ctx.parsed?.y ?? 0).toFixed(1)})`
              },
            },
          },
        },
        scales: {
          x: { min: 0, max: 100, title: { display: true, text: 'Feature 1' } },
          y: { min: 0, max: 100, title: { display: true, text: 'Feature 2' } },
        },
      },
    })

    return () => {
      chartInstance.current?.destroy()
      chartInstance.current = null
    }
  }, [points, centers, assignments])

  return (
    <div className="ml-visualizer">
      <div className="ml-controls">
        <label>
          <span>Number of clusters (k)</span>
          <input
            type="range"
            min={1}
            max={5}
            value={k}
            onChange={(e) => setK(parseInt(e.target.value))}
          />
          <strong>{k}</strong>
        </label>
        <button className="btn btn-outline btn-small" onClick={() => setSeed((s) => s * 7 + 3)}>
          New random data
        </button>
      </div>
      <p className="small">
        K-Means partitions points into {k} clusters. Move the slider to see the
        centroids and assignments update in real time.
      </p>
      <canvas ref={chartRef} />
    </div>
  )
}

/* ---------------- SVM ---------------- */
interface SVMPoint {
  x: number
  y: number
  label: 1 | -1
}

function generateSVMData(seed: number, count: number): SVMPoint[] {
  let s = seed
  const rand = () => {
    s = (s * 1664525 + 1013904223) % 4294967296
    return s / 4294967296
  }
  return Array.from({ length: count }, () => ({
    x: rand() * 100,
    y: rand() * 100,
    label: rand() > 0.5 ? 1 : -1,
  }))
}

const SVMColors: Record<number, string> = { 1: '#7c3aed', [-1]: '#f59e0b' }

const SVMVisualizer: React.FC = () => {
  const [kernel, setKernel] = useState<'linear' | 'poly' | 'rbf'>('linear')
  const [seed, setSeed] = useState(7)
  const chartRef = useRef<HTMLCanvasElement>(null)
  const chartInstance = useRef<Chart | null>(null)

  const points = useMemo(() => generateSVMData(seed, 80), [seed])

  // Simple decision-boundary visualization: linear kernel = diagonal split,
  // poly = curved boundary, rbf = ellipse-ish around origin cluster
  useEffect(() => {
    if (!chartRef.current) return
    if (chartInstance.current) chartInstance.current.destroy()

    const boundaryDataset = {
      label: 'Decision boundary',
      data: [] as { x: number; y: number }[],
      borderColor: '#111827',
      borderWidth: 3,
      pointRadius: 0,
      fill: false,
      type: 'line' as const,
    }

    if (kernel === 'linear') {
      for (let x = 0; x <= 100; x += 5) {
        boundaryDataset.data.push({ x, y: 100 - x })
      }
    } else if (kernel === 'poly') {
      for (let x = 0; x <= 100; x += 5) {
        boundaryDataset.data.push({ x, y: 100 - Math.pow(x / 100, 2) * 100 })
      }
    } else {
      for (let x = 0; x <= 100; x += 5) {
        const y = 50 + 40 * Math.sin((x / 100) * Math.PI)
        boundaryDataset.data.push({ x, y })
      }
    }

    const positive = points.filter((p) => p.label === 1)
    const negative = points.filter((p) => p.label === -1)

    chartInstance.current = new Chart(chartRef.current, {
      type: 'scatter',
      data: {
        datasets: [
          {
            label: 'Class A',
            data: positive.map((p) => ({ x: p.x, y: p.y })),
            pointBackgroundColor: SVMColors[1],
            pointRadius: 8,
            pointStyle: 'circle',
          },
          {
            label: 'Class B',
            data: negative.map((p) => ({ x: p.x, y: p.y })),
            pointBackgroundColor: SVMColors[-1],
            pointRadius: 8,
            pointStyle: 'triangle',
          },
          boundaryDataset,
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: true,
        plugins: {
          legend: { position: 'bottom' as const },
          tooltip: { enabled: true },
        },
        scales: {
          x: { min: 0, max: 100, title: { display: true, text: 'Feature 1' } },
          y: { min: 0, max: 100, title: { display: true, text: 'Feature 2' } },
        },
      },
    })

    return () => {
      chartInstance.current?.destroy()
      chartInstance.current = null
    }
  }, [points, kernel])

  return (
    <div className="ml-visualizer">
      <div className="ml-controls">
        <label>
          <span>Kernel</span>
          <select
            value={kernel}
            onChange={(e) => setKernel(e.target.value as 'linear' | 'poly' | 'rbf')}
          >
            <option value="linear">Linear</option>
            <option value="poly">Polynomial</option>
            <option value="rbf">RBF</option>
          </select>
        </label>
        <button className="btn btn-outline btn-small" onClick={() => setSeed((s) => s * 5 + 11)}>
          New random data
        </button>
      </div>
      <p className="small">
        SVM draws a decision boundary between two classes. Change the kernel to
        see how the boundary changes from straight to curved.
      </p>
      <canvas ref={chartRef} />
    </div>
  )
}

/* ---------------- Neural Network ---------------- */
const NeuralNetworkVisualizer: React.FC = () => {
  const [inputA, setInputA] = useState(0.7)
  const [inputB, setInputB] = useState(0.3)
  const [w1, setW1] = useState(0.8)
  const [w2, setW2] = useState(0.4)
  const [bias, setBias] = useState(0.1)

  const activation = (x: number) => 1 / (1 + Math.exp(-x)) // sigmoid
  const raw = inputA * w1 + inputB * w2 + bias
  const output = activation(raw)

  return (
    <div className="ml-visualizer">
      <div className="ml-controls">
        <label>
          <span>Input A</span>
          <input
            type="range"
            min={0}
            max={1}
            step={0.01}
            value={inputA}
            onChange={(e) => setInputA(parseFloat(e.target.value))}
          />
          <strong>{inputA.toFixed(2)}</strong>
        </label>
        <label>
          <span>Input B</span>
          <input
            type="range"
            min={0}
            max={1}
            step={0.01}
            value={inputB}
            onChange={(e) => setInputB(parseFloat(e.target.value))}
          />
          <strong>{inputB.toFixed(2)}</strong>
        </label>
        <label>
          <span>Weight 1</span>
          <input
            type="range"
            min={-2}
            max={2}
            step={0.1}
            value={w1}
            onChange={(e) => setW1(parseFloat(e.target.value))}
          />
          <strong>{w1.toFixed(1)}</strong>
        </label>
        <label>
          <span>Weight 2</span>
          <input
            type="range"
            min={-2}
            max={2}
            step={0.1}
            value={w2}
            onChange={(e) => setW2(parseFloat(e.target.value))}
          />
          <strong>{w2.toFixed(1)}</strong>
        </label>
        <label>
          <span>Bias</span>
          <input
            type="range"
            min={-2}
            max={2}
            step={0.1}
            value={bias}
            onChange={(e) => setBias(parseFloat(e.target.value))}
          />
          <strong>{bias.toFixed(1)}</strong>
        </label>
      </div>

      <p className="small">
        A single-neuron network: output = sigmoid(A·w1 + B·w2 + bias). Explore
        how the weights and bias shape the output.
      </p>

      <div className="nn-diagram">
        <div className="nn-layer">
          <div className="nn-node">A<br /><small>{inputA.toFixed(2)}</small></div>
          <div className="nn-node">B<br /><small>{inputB.toFixed(2)}</small></div>
        </div>
        <div className="nn-arrows">→</div>
        <div className="nn-layer">
          <div className="nn-node nn-hidden">neuron<br /><small>σ({raw.toFixed(2)})</small></div>
        </div>
        <div className="nn-arrows">→</div>
        <div className="nn-layer">
          <div className="nn-node nn-output">output<br /><small>{output.toFixed(3)}</small></div>
        </div>
      </div>

      <div className="nn-output-card">
        <div className="nn-output-value">{output.toFixed(3)}</div>
        <div className="nn-output-label">sigmoid({raw.toFixed(2)})</div>
        <div className="nn-bar">
          <div className="nn-bar-fill" style={{ width: `${output * 100}%` }} />
        </div>
      </div>
    </div>
  )
}

/* ---------------- Main page ---------------- */
const MLVisualizer: React.FC = () => {
  const [tab, setTab] = useState<VisualizerTab>('kmeans')

  return (
    <div className="page ml-page">
      <div className="container">
        <h1>ML / DL Visualizations</h1>
        <p className="welcome">
          Explore ML algorithms interactively. Adjust the parameters and watch
          the results update in real time.
        </p>

        <div className="ml-tabs">
          <button
            className={`ml-tab ${tab === 'kmeans' ? 'active' : ''}`}
            onClick={() => setTab('kmeans')}
          >
            K-Means
          </button>
          <button
            className={`ml-tab ${tab === 'svm' ? 'active' : ''}`}
            onClick={() => setTab('svm')}
          >
            SVM
          </button>
          <button
            className={`ml-tab ${tab === 'nn' ? 'active' : ''}`}
            onClick={() => setTab('nn')}
          >
            Neural Network
          </button>
        </div>

        <div className="ml-panel">
          {tab === 'kmeans' && <KMeansVisualizer />}
          {tab === 'svm' && <SVMVisualizer />}
          {tab === 'nn' && <NeuralNetworkVisualizer />}
        </div>
      </div>
    </div>
  )
}

export default MLVisualizer
