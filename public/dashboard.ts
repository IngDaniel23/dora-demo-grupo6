interface MetricData {
  value: string;
  level: 'elite' | 'high' | 'medium' | 'low';
}

interface DoraMetrics {
  deploymentFrequency: MetricData;
  leadTimeForChanges: MetricData;
  changeFailureRate: MetricData;
  fdrt: MetricData;
  measuredAt: string;
}

function updateCard(id: string, data: MetricData) {
  const card = document.getElementById(`card-${id}`);
  const valEl = document.getElementById(`val-${id}`);
  const badgeEl = document.getElementById(`badge-${id}`);

  if (valEl && badgeEl && card) {
    valEl.textContent = data.value;
    badgeEl.textContent = data.level;
    badgeEl.className = `badge ${data.level}`;
    
    // trigger animation
    card.classList.remove('updated');
    void card.offsetWidth; // force reflow
    card.classList.add('updated');
  }
}

async function fetchMetrics() {
  try {
    const res = await fetch('http://localhost:3000/api/metrics');
    if (!res.ok) throw new Error('Failed to fetch metrics');
    const data: DoraMetrics = await res.json();

    updateCard('df', data.deploymentFrequency);
    updateCard('lt', data.leadTimeForChanges);
    updateCard('cfr', data.changeFailureRate);
    updateCard('fdrt', data.fdrt);
  } catch (err) {
    console.error(err);
  }
}

document.getElementById('btn-crash')?.addEventListener('click', async () => {
  try {
    const res = await fetch('http://localhost:3000/crash');
    if (!res.ok) {
      throw new Error('Server returned an error');
    }
  } catch (err) {
    const banner = document.getElementById('alert-banner');
    if (banner) {
      banner.textContent = '💥 Error de demo DORA — Sentry alert triggered!';
      banner.classList.remove('hidden');
      setTimeout(() => banner.classList.add('hidden'), 5000);
    }
  }
});

document.getElementById('btn-recover')?.addEventListener('click', async () => {
  try {
    const res = await fetch('http://localhost:3000/api/recover');
    const data = await res.json();
    if (data.status === 'recovered') {
      updateCard('fdrt', { value: `< ${data.fdrt_sec} sec`, level: 'elite' });
    }
  } catch (err) {
    console.error(err);
  }
});

// Initial fetch and polling
fetchMetrics();
setInterval(fetchMetrics, 5000);
