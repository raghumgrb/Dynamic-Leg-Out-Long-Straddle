// ===== CHARTS — Chart.js configurations =====

const Charts = (() => {
  Chart.defaults.color = '#94a3b8';
  Chart.defaults.borderColor = 'rgba(255,255,255,0.05)';
  Chart.defaults.font.family = "'Segoe UI', system-ui, sans-serif";

  const chartInstances = {};
  const MAX_RT_POINTS = 30;

  // Gradient helper
  const gradient = (ctx, color1, color2) => {
    const g = ctx.createLinearGradient(0, 0, 0, 200);
    g.addColorStop(0, color1);
    g.addColorStop(1, color2);
    return g;
  };

  // Real-time Heart Rate Chart
  const initHeartRate = () => {
    const ctx = document.getElementById('chart-heartrate').getContext('2d');
    const data = HealthTracker.get('history').bpm.slice(-MAX_RT_POINTS);
    const labels = data.map((_, i) => i === data.length - 1 ? 'now' : `${data.length - i - 1}s`);

    chartInstances.heartrate = new Chart(ctx, {
      type: 'line',
      data: {
        labels,
        datasets: [
          {
            label: 'BPM',
            data: [...data],
            borderColor: '#ff4757',
            borderWidth: 2.5,
            pointRadius: 0,
            pointHoverRadius: 5,
            tension: 0.4,
            fill: true,
            backgroundColor: (ctx) => gradient(ctx.chart.ctx, 'rgba(255,71,87,0.25)', 'rgba(255,71,87,0.0)'),
            yAxisID: 'y',
          },
          {
            label: 'Activity',
            data: data.map(v => Math.round((v - 55) * 1.5)),
            borderColor: '#2ed573',
            borderWidth: 2,
            pointRadius: 0,
            tension: 0.4,
            fill: true,
            backgroundColor: (ctx) => gradient(ctx.chart.ctx, 'rgba(46,213,115,0.15)', 'rgba(46,213,115,0.0)'),
            yAxisID: 'y1',
          }
        ]
      },
      options: {
        responsive: true,
        animation: { duration: 400 },
        interaction: { mode: 'index', intersect: false },
        plugins: { legend: { display: false } },
        scales: {
          x: { grid: { display: false }, ticks: { maxTicksLimit: 8 } },
          y: {
            min: 45, max: 130,
            position: 'left',
            grid: { color: 'rgba(255,255,255,0.04)' },
            ticks: { callback: v => v + ' bpm' }
          },
          y1: {
            min: 0, max: 100,
            position: 'right',
            grid: { display: false },
            ticks: { display: false }
          }
        }
      }
    });
  };

  const updateHeartRate = (bpm) => {
    const chart = chartInstances.heartrate;
    if (!chart) return;
    chart.data.labels.push('now');
    chart.data.labels.shift();
    chart.data.datasets[0].data.push(bpm);
    chart.data.datasets[0].data.shift();
    chart.data.datasets[1].data.push(Math.round((bpm - 55) * 1.5));
    chart.data.datasets[1].data.shift();
    chart.update('none');
  };

  // Weekly Steps Bar Chart
  const initSteps = () => {
    const ctx = document.getElementById('chart-steps').getContext('2d');
    const history = HealthTracker.get('history').steps;
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].slice(0, history.length);

    chartInstances.steps = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: days,
        datasets: [{
          data: history,
          backgroundColor: history.map((v, i) =>
            i === history.length - 1
              ? 'rgba(46,213,115,0.9)'
              : 'rgba(46,213,115,0.35)'
          ),
          borderColor: history.map((_, i) =>
            i === history.length - 1 ? '#2ed573' : 'transparent'
          ),
          borderWidth: 2,
          borderRadius: 8,
          borderSkipped: false,
        }]
      },
      options: {
        responsive: true,
        plugins: { legend: { display: false } },
        scales: {
          x: { grid: { display: false } },
          y: {
            beginAtZero: true,
            grid: { color: 'rgba(255,255,255,0.04)' },
            ticks: { callback: v => v >= 1000 ? (v / 1000).toFixed(0) + 'k' : v }
          }
        }
      }
    });
  };

  // Sleep Quality Line Chart
  const initSleep = () => {
    const ctx = document.getElementById('chart-sleep').getContext('2d');
    const history = HealthTracker.get('history').sleep;
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].slice(0, history.length);

    chartInstances.sleep = new Chart(ctx, {
      type: 'line',
      data: {
        labels: days,
        datasets: [{
          data: history,
          borderColor: '#5f27cd',
          borderWidth: 2.5,
          pointRadius: 4,
          pointBackgroundColor: '#5f27cd',
          tension: 0.4,
          fill: true,
          backgroundColor: (ctx) => gradient(ctx.chart.ctx, 'rgba(95,39,205,0.3)', 'rgba(95,39,205,0.0)'),
        }]
      },
      options: {
        responsive: true,
        plugins: { legend: { display: false } },
        scales: {
          x: { grid: { display: false } },
          y: {
            min: 4, max: 10,
            grid: { color: 'rgba(255,255,255,0.04)' },
            ticks: { callback: v => v + 'h' }
          }
        }
      }
    });
  };

  // Calories Donut
  const initCalories = () => {
    const ctx = document.getElementById('chart-calories').getContext('2d');
    chartInstances.calories = new Chart(ctx, {
      type: 'doughnut',
      data: {
        labels: ['BMR', 'Exercise', 'Activity', 'Remaining'],
        datasets: [{
          data: [900, 450, 490, 660],
          backgroundColor: ['#ff4757', '#ff9f43', '#feca57', 'rgba(255,255,255,0.08)'],
          borderWidth: 0,
          hoverOffset: 8,
        }]
      },
      options: {
        cutout: '72%',
        plugins: {
          legend: {
            position: 'bottom',
            labels: { padding: 16, usePointStyle: true, pointStyleWidth: 10 }
          }
        }
      }
    });
  };

  // Nutrition Radar
  const initNutrition = () => {
    const ctx = document.getElementById('chart-nutrition').getContext('2d');
    chartInstances.nutrition = new Chart(ctx, {
      type: 'radar',
      data: {
        labels: ['Protein', 'Carbs', 'Fats', 'Fiber', 'Vitamins', 'Minerals'],
        datasets: [
          {
            label: 'Actual',
            data: [85, 70, 78, 60, 90, 75],
            borderColor: '#00d4ff',
            backgroundColor: 'rgba(0,212,255,0.1)',
            borderWidth: 2,
            pointBackgroundColor: '#00d4ff',
            pointRadius: 4,
          },
          {
            label: 'Goal',
            data: [100, 100, 100, 100, 100, 100],
            borderColor: 'rgba(255,255,255,0.12)',
            backgroundColor: 'transparent',
            borderWidth: 1,
            borderDash: [4, 4],
            pointRadius: 0,
          }
        ]
      },
      options: {
        plugins: { legend: { display: false } },
        scales: {
          r: {
            min: 0, max: 100,
            ticks: { display: false },
            grid: { color: 'rgba(255,255,255,0.06)' },
            angleLines: { color: 'rgba(255,255,255,0.06)' },
            pointLabels: { font: { size: 11 }, color: '#94a3b8' }
          }
        }
      }
    });
  };

  // Blood Pressure Trend
  const initBpTrend = () => {
    const ctx = document.getElementById('chart-bp-trend').getContext('2d');
    const history = HealthTracker.get('history');
    const days = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

    chartInstances.bp = new Chart(ctx, {
      type: 'line',
      data: {
        labels: days,
        datasets: [
          {
            label: 'Systolic',
            data: history.sys,
            borderColor: '#ff4757',
            borderWidth: 2,
            pointRadius: 3,
            pointBackgroundColor: '#ff4757',
            tension: 0.4,
            fill: false,
          },
          {
            label: 'Diastolic',
            data: history.dia,
            borderColor: '#54a0ff',
            borderWidth: 2,
            pointRadius: 3,
            pointBackgroundColor: '#54a0ff',
            tension: 0.4,
            fill: false,
          }
        ]
      },
      options: {
        responsive: true,
        plugins: { legend: { position: 'bottom', labels: { padding: 12, usePointStyle: true } } },
        scales: {
          x: { grid: { display: false } },
          y: {
            min: 60, max: 140,
            grid: { color: 'rgba(255,255,255,0.04)' }
          }
        }
      }
    });
  };

  // Calorie Intake vs Burn trend
  const initCalTrend = () => {
    const ctx = document.getElementById('chart-cal-trend').getContext('2d');
    const burn = [1650, 1820, 1740, 1890, 1840, 1960, 1720];
    const intake = [2100, 1950, 2200, 1800, 2180, 2050, 1900];
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

    chartInstances.calTrend = new Chart(ctx, {
      type: 'line',
      data: {
        labels: days,
        datasets: [
          {
            label: 'Intake',
            data: intake,
            borderColor: '#ff6b6b',
            backgroundColor: 'rgba(255,107,107,0.1)',
            borderWidth: 2,
            pointRadius: 4,
            tension: 0.4,
            fill: true,
          },
          {
            label: 'Burned',
            data: burn,
            borderColor: '#feca57',
            backgroundColor: 'rgba(254,202,87,0.1)',
            borderWidth: 2,
            pointRadius: 4,
            tension: 0.4,
            fill: true,
          }
        ]
      },
      options: {
        responsive: true,
        plugins: { legend: { position: 'bottom', labels: { padding: 12, usePointStyle: true } } },
        scales: {
          x: { grid: { display: false } },
          y: {
            min: 1400, max: 2400,
            grid: { color: 'rgba(255,255,255,0.04)' },
            ticks: { callback: v => v >= 1000 ? (v / 1000).toFixed(1) + 'k' : v }
          }
        }
      }
    });
  };

  // Macro orb canvases (animated donut rings)
  const initMacroOrbs = () => {
    const orbs = [
      { id: 'orb-canvas-protein', pct: 0.87, color: '#ff6b6b', bg: 'rgba(255,107,107,0.12)' },
      { id: 'orb-canvas-carbs', pct: 0.70, color: '#feca57', bg: 'rgba(254,202,87,0.12)' },
      { id: 'orb-canvas-fats', pct: 0.58, color: '#54a0ff', bg: 'rgba(84,160,255,0.12)' },
    ];

    orbs.forEach(({ id, pct, color, bg }) => {
      const canvas = document.getElementById(id);
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      canvas.width = 140; canvas.height = 140;

      let animPct = 0;
      const draw = () => {
        ctx.clearRect(0, 0, 140, 140);
        ctx.beginPath();
        ctx.arc(70, 70, 54, 0, Math.PI * 2);
        ctx.strokeStyle = bg;
        ctx.lineWidth = 10;
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(70, 70, 54, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * animPct);
        ctx.strokeStyle = color;
        ctx.lineWidth = 10;
        ctx.lineCap = 'round';
        ctx.shadowBlur = 12;
        ctx.shadowColor = color;
        ctx.stroke();
        ctx.shadowBlur = 0;
      };

      const animate = () => {
        if (animPct < pct) {
          animPct = Math.min(animPct + 0.015, pct);
          draw();
          requestAnimationFrame(animate);
        } else { draw(); }
      };
      setTimeout(() => animate(), 400);
    });
  };

  // Goal ring for activity
  const initGoalRing = () => {
    const canvas = document.getElementById('goal-ring-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const size = 200;
    canvas.width = size; canvas.height = size;
    const cx = size / 2, cy = size / 2, r = 80;
    const rings = [
      { pct: 0.78, color: '#00d4ff', glow: '#00d4ff', width: 14, radius: r },
      { pct: 0.60, color: '#ff9f43', glow: '#ff9f43', width: 10, radius: r - 24 },
      { pct: 0.92, color: '#2ed573', glow: '#2ed573', width: 8,  radius: r - 44 },
    ];

    let animPct = rings.map(() => 0);
    const done = rings.map(() => false);

    const draw = () => {
      ctx.clearRect(0, 0, size, size);
      rings.forEach(({ color, width, radius }, i) => {
        ctx.beginPath();
        ctx.arc(cx, cy, radius, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(255,255,255,0.05)';
        ctx.lineWidth = width;
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(cx, cy, radius, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * animPct[i]);
        ctx.strokeStyle = color;
        ctx.lineWidth = width;
        ctx.lineCap = 'round';
        ctx.shadowBlur = 16;
        ctx.shadowColor = rings[i].glow;
        ctx.stroke();
        ctx.shadowBlur = 0;
      });
    };

    const animate = () => {
      let allDone = true;
      rings.forEach((ring, i) => {
        if (!done[i]) {
          animPct[i] = Math.min(animPct[i] + 0.012, ring.pct);
          if (animPct[i] >= ring.pct) done[i] = true;
          allDone = false;
        }
      });
      draw();
      if (!allDone) requestAnimationFrame(animate);
    };
    setTimeout(() => animate(), 600);
  };

  // Sparkline mini charts
  const initSparklines = () => {
    const sparks = [
      { id: 'spark-bpm', data: HealthTracker.get('history').bpm.slice(-10), color: '#ff4757' },
      { id: 'spark-steps', data: HealthTracker.get('history').steps, color: '#2ed573' },
      { id: 'spark-cal', data: HealthTracker.get('history').cal, color: '#ff9f43' },
      { id: 'spark-sleep', data: HealthTracker.get('history').sleep, color: '#5f27cd' },
      { id: 'spark-bp', data: HealthTracker.get('history').sys, color: '#54a0ff' },
      { id: 'spark-water', data: [1.2, 1.4, 1.8, 2.1, 1.6, 1.9, 1.8], color: '#00d4ff' },
    ];

    sparks.forEach(({ id, data, color }) => {
      const canvas = document.getElementById(id);
      if (!canvas) return;
      new Chart(canvas, {
        type: 'line',
        data: {
          labels: data.map(() => ''),
          datasets: [{ data, borderColor: color, borderWidth: 1.5, pointRadius: 0, tension: 0.4, fill: false }]
        },
        options: {
          responsive: false,
          animation: false,
          plugins: { legend: { display: false }, tooltip: { enabled: false } },
          scales: { x: { display: false }, y: { display: false } }
        }
      });
    });
  };

  // ECG Animation on canvas
  const initECG = () => {
    const canvas = document.getElementById('ecg-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const W = canvas.offsetWidth || 500;
    const H = 100;
    canvas.width = W; canvas.height = H;

    let x = 0;
    const speed = 2;
    const ecgShape = [0, 0, 0, 0, 0, 0.1, -0.2, 0.8, -0.3, 0.15, 0, 0, 0.08, 0.05, 0, 0, 0, 0, 0, 0];
    let shapeIdx = 0;
    let beatTimer = 0;

    ctx.clearRect(0, 0, W, H);

    const draw = () => {
      ctx.fillStyle = 'rgba(10,18,36,0.4)';
      ctx.fillRect(0, 0, W, H);

      ctx.beginPath();
      ctx.moveTo(x, H / 2);

      beatTimer++;
      if (beatTimer > 30) {
        const yOffset = ecgShape[shapeIdx % ecgShape.length];
        ctx.lineTo(x + speed, H / 2 - yOffset * (H * 0.4));
        shapeIdx++;
        if (shapeIdx >= ecgShape.length) { shapeIdx = 0; beatTimer = 0; }
      } else {
        ctx.lineTo(x + speed, H / 2 + (Math.random() - 0.5) * 2);
      }

      ctx.strokeStyle = '#2ed573';
      ctx.lineWidth = 1.5;
      ctx.shadowBlur = 6;
      ctx.shadowColor = '#2ed573';
      ctx.stroke();
      ctx.shadowBlur = 0;

      x += speed;
      if (x > W) {
        ctx.clearRect(0, 0, W, H);
        x = 0;
      }

      requestAnimationFrame(draw);
    };
    draw();
  };

  const initAll = () => {
    initHeartRate();
    initSteps();
    initSleep();
    initCalories();
    initNutrition();
    initBpTrend();
    initCalTrend();
    initMacroOrbs();
    initGoalRing();
    initSparklines();
    initECG();
  };

  return { initAll, updateHeartRate };
})();

window.Charts = Charts;
