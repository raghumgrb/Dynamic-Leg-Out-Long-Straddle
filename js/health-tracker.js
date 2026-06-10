// ===== HEALTH TRACKER — Data Layer & Store =====

const HealthTracker = (() => {
  const STORE_KEY = 'healthviz_data';

  const defaults = {
    vitals: { bpm: 72, sys: 120, dia: 80, spo2: 98, temp: 37.1, weight: 70, resp: 16 },
    activity: { steps: 8432, calories: 1840, activeMins: 52, distance: 6.1, type: 'Running' },
    nutrition: { foodCal: 2180, protein: 142, carbs: 210, fats: 58, water: 1.8 },
    sleep: { bedtime: '22:45', waketime: '06:15', quality: 8, hours: 7.5 },
    history: {
      bpm: [68,72,75,71,69,74,76,72,70,73,72,71],
      steps: [6200, 8900, 7400, 9100, 8432, 10200, 7800],
      sleep: [6.5, 7.8, 7.2, 8.1, 7.5, 6.9, 7.5],
      cal: [1600, 2100, 1850, 2200, 1840, 1950, 2050],
      sys: [118, 122, 119, 121, 120, 117, 120],
      dia: [78, 82, 79, 80, 80, 76, 80],
    }
  };

  let data = JSON.parse(localStorage.getItem(STORE_KEY) || 'null') || defaults;

  const save = () => localStorage.setItem(STORE_KEY, JSON.stringify(data));

  const get = (key) => key ? data[key] : data;

  const update = (section, values) => {
    data[section] = { ...data[section], ...values };
    if (section === 'vitals' && values.bpm) {
      data.history.bpm.push(values.bpm);
      if (data.history.bpm.length > 20) data.history.bpm.shift();
    }
    save();
    window.dispatchEvent(new CustomEvent('healthUpdate', { detail: { section, values } }));
  };

  // Simulate real-time BPM fluctuation
  const startSimulation = () => {
    setInterval(() => {
      const base = data.vitals.bpm;
      const noise = Math.round((Math.random() - 0.5) * 6);
      const newBpm = Math.min(Math.max(base + noise, 55), 110);
      data.history.bpm.push(newBpm);
      if (data.history.bpm.length > 30) data.history.bpm.shift();
      save();
      window.dispatchEvent(new CustomEvent('realtimeBpm', { detail: { bpm: newBpm } }));
    }, 1200);

    // SpO2 fluctuation
    setInterval(() => {
      const spo2 = 96 + Math.round(Math.random() * 3);
      window.dispatchEvent(new CustomEvent('realtimeSpo2', { detail: { spo2 } }));
    }, 3000);

    // Steps increment
    setInterval(() => {
      data.activity.steps += Math.floor(Math.random() * 3);
      save();
      window.dispatchEvent(new CustomEvent('realtimeSteps', { detail: { steps: data.activity.steps } }));
    }, 4000);
  };

  return { get, update, startSimulation };
})();

window.HealthTracker = HealthTracker;
