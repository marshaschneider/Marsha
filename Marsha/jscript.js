let currentSpeedMode = 0;

function initializeGaugeMarks() {
  const speedMarks = document.getElementById('speedMarks');
  const rpmMarks = document.getElementById('rpmMarks');

  // Kecepatan (0 - 180)
  for (let i = 0; i <= 180; i += 20) {
    const angle = -120 + (i / 180) * 240;
    const mark = document.createElement('div');
    mark.className = 'gauge-mark';
    mark.style.left = '50%';
    mark.style.bottom = '50%';
    mark.style.transform = `translate(-50%, 50%) rotate(${angle}deg) translateY(-78px)`;
    speedMarks.appendChild(mark);

    const number = document.createElement('div');
    number.textContent = i;
    number.style.position = 'absolute';
    number.style.left = '50%';
    number.style.bottom = '50%';
    // Rumus rotasi balik agar angka tetap tegak (rotate(-angle))
    number.style.transform = `rotate(${angle}deg) translateY(-90px) rotate(${-angle}deg) translateX(-50%)`;
    number.style.fontSize = '10px';
    number.style.color = '#ffeb3b';
    number.style.textShadow = "1px 1px 2px #000";
    number.style.textAlign = 'center';
    number.style.width = '20px';
    speedMarks.appendChild(number);
  }

  // RPM (1 - 12)
  for (let i = 1; i <= 12; i++) {
    const angle = -120 + ((i - 1) / 11) * 240;
    const mark = document.createElement('div');
    mark.className = 'gauge-mark';
    mark.style.left = '50%';
    mark.style.bottom = '50%';
    mark.style.transform = `translate(-50%, 50%) rotate(${angle}deg) translateY(-38px)`;
    rpmMarks.appendChild(mark);

    const number = document.createElement('div');
    number.textContent = i;
    number.style.position = 'absolute';
    number.style.left = '50%';
    number.style.bottom = '50%';
    number.style.transform = `rotate(${angle}deg) translateY(-50px) rotate(${-angle}deg) translateX(-50%)`;
    number.style.fontSize = '8px';
    number.style.color = '#ffeb3b';
    number.style.textShadow = "2px 2px 2px #000";
    number.style.textAlign = 'center';
    number.style.width = '14px';
    rpmMarks.appendChild(number);
  }
}

function convertSpeed(speedMS, mode) {
  switch (mode) {
    case 0: return { value: Math.round(speedMS * 3.6), unit: 'KM/H' };
    case 1: return { value: Math.round(speedMS * 2.237), unit: 'MPH' };
    case 2: return { value: Math.round(speedMS * 1.944), unit: 'KNTS' };
    default: return { value: Math.round(speedMS * 3.6), unit: 'KM/H' };
  }
}

function setSpeed(speedMS) {
  const converted = convertSpeed(speedMS, currentSpeedMode);
  const speedDisplay = document.getElementById("speedValue");
  const speedNeedle = document.getElementById('speedNeedle');

  // Update Teks
  speedDisplay.innerHTML = `${converted.value} <span style="font-size:12px;">${converted.unit}</span>`;
  
  // Update Jarum (asumsi max gauge adalah 180 unit)
  const angle = -120 + (Math.min(converted.value / 180, 1) * 240);
  speedNeedle.style.transform = `translate(-50%, -100%) rotate(${angle}deg)`;
}

function setRPM(rpm) {
  const maxRPM = 9000;
  const needle = document.getElementById("rpmNeedle");
  const lights = document.querySelectorAll('.rpm-lights .light');
  
  // Update Lampu RPM
  const activeLights = Math.round((rpm / maxRPM) * lights.length);
  lights.forEach((light, i) => {
    light.classList.toggle('active', i < activeLights);
  });

  // Update Jarum RPM
  const angle = -120 + (Math.min(rpm / maxRPM, 1) * 240);
  if (needle) {
    needle.style.transform = `translate(-50%, -100%) rotate(${angle}deg)`;
  }

  // Glow (logic pemindahan status lampu ke icon)
  const lightsIcon = document.getElementById('lightsIcon');
  const isGlow = lightsIcon.classList.contains('lights-on') || lightsIcon.classList.contains('lights-high');
  
  document.getElementById('rpmMarks').classList.toggle('glow', isGlow);
  document.querySelector('.gauge.rpm .gauge-label').classList.toggle('glow', isGlow);
}

function setGear(gear, speedMS) {
  const g = document.getElementById('gearDisplay');
  // Gunakan speedMS (meter per second) untuk deteksi berhenti
  if (speedMS < 0.1) {
    g.textContent = 'N';
  } else if (gear === 0 || gear === 'R') {
    g.textContent = 'R';
  } else {
    g.textContent = gear;
  }
}

function setHeadlights(state) {
  const icon = document.getElementById('lightsIcon');
  const states = ['lights-off', 'lights-on', 'lights-high'];
  icon.className = `status-icon ${states[state]}`;

  const elementsToGlow = [
    document.getElementById('gearDisplay'),
    document.getElementById('speedValue'),
    document.getElementById('speedMarks'),
    document.querySelector('.gauge.speed .gauge-label'),
    document.getElementById('rpmMarks'),
    document.querySelector('.gauge.rpm .gauge-label')
  ];

  const shouldGlow = state > 0;
  elementsToGlow.forEach(el => {
    if (el) el.classList.toggle('glow', shouldGlow);
  });
}

// Fungsi lainnya (setFuel, setHealth, dll) tetap sama...
function setEngine(state) {
  document.getElementById('engineIcon').className = `status-icon ${state ? 'engine-on' : 'engine-off'}`;
}

function setFuel(fuel) {
  const percent = Math.round(fuel * 100);
  document.getElementById('fuelValue').textContent = `${percent}%`;
}

function setHealth(health) {
  const percent = Math.round(health * 100);
  document.getElementById('healthValue').textContent = `${percent}%`;
}

document.addEventListener('DOMContentLoaded', () => {
  initializeGaugeMarks();
  setEngine(false);
  setSpeed(0);
  setRPM(0);
  setFuel(0);
  setHealth(0);
  setGear("N", 0);
  setHeadlights(0);
  setSpeedMode(0);
});