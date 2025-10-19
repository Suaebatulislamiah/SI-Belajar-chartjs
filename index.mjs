import express from "express";
import { ChartJSNodeCanvas } from "chartjs-node-canvas";

const app = express();
const port = 3000;
const width = 600;
const height = 400;

const chartJSNodeCanvas = new ChartJSNodeCanvas({
  width,
  height,
  backgroundColour: "white",
});

async function generateChart(type, labels, data, colors, labelName, solid = false) {
  const total = data.reduce((a, b) => a + b, 0);

  const configuration = {
    type,
    data: {
      labels,
      datasets: [
        {
          label: labelName,
          data,
          backgroundColor: solid ? colors : colors.map((c) => `${c}BB`),
          borderColor: "#fff",
          borderWidth: 2,
          fill: true,
          tension: 0.4,
        },
      ],
    },
    options: {
      responsive: false,
      plugins: {
        legend: {
          position: "bottom",
          labels: { color: "#880e4f", font: { size: 13 } },
        },
        title: {
          display: true,
          text: labelName,
          font: { size: 18, weight: "bold" },
          color: "#ad1457",
        },
        tooltip: {
          callbacks: {
            label: function (context) {
              const value = context.parsed ?? context.raw ?? 0;
              const percent = total ? ((value / total) * 100).toFixed(1) : "0.0";
              return `${context.label}: ${value} (${percent}%)`;
            },
          },
        },
      },
      scales:
        type === "bar" || type === "line"
          ? {
              y: {
                beginAtZero: true,
                grid: { color: "#f8bbd0" },
                ticks: { color: "#6a1b9a", font: { size: 12 } },
              },
              x: {
                ticks: { color: "#6a1b9a", font: { size: 12 } },
              },
            }
          : {},
    },
  };

  return chartJSNodeCanvas.renderToBuffer(configuration);
}

app.get("/", async (req, res) => {
  const labels = ["ANDI", "BUDI", "CICI", "DINA", "ERIK"];
  const nilai = [95, 88, 78, 92, 85];
  const colors = ["#f06292", "#ba68c8", "#f48fb1", "#ce93d8", "#f8bbd0"];

  const charts = {
    bar: await generateChart("bar", labels, nilai, colors, "Nilai UTS Mahasiswa (Bar Chart)"),
    line: await generateChart(
      "line",
      labels,
      nilai,
      ["#ec407a", "#ec407a", "#ec407a", "#ec407a", "#ec407a"],
      "Nilai UTS Mahasiswa (Line Chart)",
      true
    ),
    pie: await generateChart("pie", labels, nilai, colors, "Distribusi Nilai UTS (Pie Chart)"),
    radar: await generateChart("radar", labels, nilai, colors, "Perbandingan Nilai UTS (Radar Chart)"),
    doughnut: await generateChart(
      "doughnut",
      labels,
      nilai,
      colors,
      "Proporsi Nilai UTS (Doughnut Chart)",
      true
    ),
  };

  const descriptions = {
    bar: "Grafik batang menunjukkan perbandingan nilai UTS setiap mahasiswa secara jelas.",
    line: "Grafik garis menggambarkan tren nilai antar mahasiswa berdasarkan urutan nama.",
    pie: "Diagram pie menunjukkan proporsi nilai yang diperoleh oleh masing-masing mahasiswa.",
    radar: "Radar chart memperlihatkan distribusi nilai secara menyeluruh dan seimbang.",
    doughnut: "Diagram doughnut menampilkan proporsi nilai antar mahasiswa lengkap dengan warna solid dan tooltip persentase.",
  };

  res.setHeader("Content-Type", "text/html");
  res.write(`<!doctype html>
<html>
  <head>
    <meta charset="utf-8" />
    <title>Daftar Nilai UTS</title>
    <style>
      body {
        font-family: 'Segoe UI', sans-serif;
        background: #fce4ec;
        color: #880e4f;
        text-align: center;
        margin: 0;
        padding: 20px;
      }
      h1 {
        color: #ad1457;
        margin-bottom: 10px;
      }
      h2 {
        color: #6a1b9a;
        font-size: 18px;
      }
      .chart-container {
        display: flex;
        flex-wrap: wrap;
        justify-content: center;
        gap: 30px;
        margin-top: 20px;
      }
      .chart-box {
        background: #ffffff;
        border-radius: 12px;
        box-shadow: 0 4px 15px rgba(240, 98, 146, 0.3);
        padding: 20px;
        width: 620px;
        transition: transform 0.2s, box-shadow 0.2s;
      }
      .chart-box:hover {
        transform: scale(1.02);
        box-shadow: 0 6px 20px rgba(173, 20, 87, 0.4);
      }
      .chart-box img {
        border-radius: 8px;
        margin-bottom: 10px;
        max-width: 100%;
        height: auto;
      }
      p {
        font-size: 14px;
        color: #6a1b9a;
      }
      footer {
        margin-top: 40px;
        font-size: 15px;
        color: #ad1457;
        background: #ffffff;
        display: inline-block;
        padding: 10px 25px;
        border-radius: 8px;
        box-shadow: 0 2px 8px rgba(240, 98, 146, 0.2);
      }
    </style>
  </head>
  <body>
    <h1>DAFTAR NILAI UTS</h1>
    <h2><b>Nama:</b> Suaebatul Islamiah &nbsp; | &nbsp; <b>NIM:</b> SI20230031</h2>
    <div class="chart-container">
      ${Object.entries(charts)
        .map(
          ([key, img]) => `
        <div class="chart-box">
          <img src="data:image/png;base64,${img.toString("base64")}" alt="${key} chart" />
          <p>${descriptions[key]}</p>
        </div>`
        )
        .join("")}
    </div>
    <footer>Visualisasi Data Nilai UTS - 2025</footer>
  </body>
</html>`);
  res.end();
});

app.listen(port, () => {
  console.log(`✅ Server berjalan di http://localhost:${port}`);
});
