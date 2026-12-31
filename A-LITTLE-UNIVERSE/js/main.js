(function () {
  const container = document.getElementById('petals-container');
  if (!container) return;

  const totalPetals = 24;
  for (let i = 0; i < totalPetals; i++) {
    const petal = document.createElement('span');
    petal.className = 'petal';
    petal.style.left = Math.random() * 100 + 'vw';
    petal.style.animationDuration = 7 + Math.random() * 8 + 's';
    petal.style.animationDelay = Math.random() * 8 + 's';
    petal.style.setProperty('--drift', (Math.random() * 120 - 60) + 'px');
    const size = 9 + Math.random() * 9;
    petal.style.width = size + 'px';
    petal.style.height = (size * 1.25) + 'px';
    container.appendChild(petal);
  }
})();