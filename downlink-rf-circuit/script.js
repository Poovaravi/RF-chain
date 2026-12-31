const diagram = document.getElementById('receiver-diagram');
const status = document.getElementById('position-status');
const positionButtons = document.querySelectorAll('.position-button');
const switches = document.querySelectorAll('.switch-unit');
const positions = new Map(Array.from(switches, (switchUnit) => [switchUnit.dataset.switch, 1]));

const fixedConnections = [
  ['UPPER', 'SW1-P2', 'upper-feed'],
  ['LOWER', 'SW2-P2', 'lower-feed'],
  ['SW1-P4', 'SW2-P3', 'sw1p4-sw2p3'],
  ['SW1-P3', 'SW3-P3', 'sw1p3-sw3p3'],
  ['SW1-P1', 'SW4-P3', 'sw1p1-sw4p3'],
  ['SW2-P1', 'SW4-P1', 'sw2p1-sw4p1'],
  ['SW2-P4', 'TERM', 'sw2p4-term'],
  ['SW3-P1', 'SW4-P2', 'sw3p1-sw4p2'],
  ['SW3-P4', 'POL1-IN', 'sw3p4-feed'],
  ['SW4-P4', 'POL2-IN', 'sw4p4-feed'],
  ['POL1-IN', 'POL1-DU1', 'pol1-path'],
  ['POL1-DU1', 'POL1-DU2', 'pol1-path'],
  ['POL1-DU2', 'POL1-TDU', 'pol1-path'],
  ['POL1-TDU', 'OUTPUT', 'pol1-output'],
  ['POL2-IN', 'POL2-DU1', 'pol2-path'],
  ['POL2-DU1', 'POL2-DU2', 'pol2-path'],
  ['POL2-DU2', 'POL2-TDU', 'pol2-path'],
  ['POL2-TDU', 'OUTPUT', 'pol2-output'],
  ['POL1-DU1', 'POL2-DU1', 'dc1'],
  ['POL1-DU2', 'POL2-DU2', 'dc2'],
  ['POL1-TDU', 'POL2-TDU', 'tdc']
];

function findRoute(source, target, edges) {
  const neighbors = new Map();
  const addNeighbor = (from, to, edge) => {
    if (!neighbors.has(from)) neighbors.set(from, []);
    neighbors.get(from).push({ node: to, edge });
  };

  edges.forEach((edge) => {
    addNeighbor(edge.from, edge.to, edge);
    addNeighbor(edge.to, edge.from, edge);
  });

  const queue = [source];
  const previous = new Map([[source, null]]);
  for (let index = 0; index < queue.length && !previous.has(target); index += 1) {
    const current = queue[index];
    (neighbors.get(current) || []).forEach(({ node, edge }) => {
      if (!previous.has(node)) {
        previous.set(node, { node: current, edge });
        queue.push(node);
      }
    });
  }

  if (!previous.has(target)) return null;
  const route = [];
  for (let node = target; node !== source;) {
    const step = previous.get(node);
    route.push(step.edge);
    node = step.node;
  }
  return route;
}

function updateSignalFlow() {
  const edges = fixedConnections.map(([from, to, link]) => ({ from, to, link }));
  switches.forEach((switchUnit) => {
    const name = switchUnit.dataset.switch;
    const pairs = positions.get(name) === 1 ? [['2', '3'], ['4', '1']] : [['2', '1'], ['4', '3']];
    pairs.forEach(([first, second]) => {
      edges.push({ from: `${name}-P${first}`, to: `${name}-P${second}`, switchName: name, pair: `${first}-${second}` });
    });
  });

  const routes = ['UPPER', 'LOWER']
    .map((source) => findRoute(source, 'OUTPUT', edges))
    .filter(Boolean);
  const activeLinks = new Set(routes.flatMap((route) =>
    route.filter((edge) => edge.link).map((edge) => edge.link)
  ));
  // Both diplexer feeds continuously reach their respective switch inputs.
  activeLinks.add('upper-feed');
  activeLinks.add('lower-feed');
  // In SW1 position 1, P2 connects through the arc to P3 and the LNA1 line.
  if (positions.get('SW1') === 1) activeLinks.add('sw1p3-sw3p3');
  if (routes.length) activeLinks.add('output-tail');
  diagram.querySelectorAll('.signal-flow[data-link]').forEach((path) => {
    path.classList.toggle('is-active', activeLinks.has(path.dataset.link));
  });

  const activePairs = new Set(routes.flatMap((route) =>
    route.filter((edge) => edge.switchName).map((edge) => `${edge.switchName}:${edge.pair}`)
  ));
  if (positions.get('SW1') === 1) activePairs.add('SW1:2-3');
  diagram.querySelectorAll('.switch-route[data-pair]').forEach((path) => {
    const switchName = path.closest('.switch-unit').dataset.switch;
    path.classList.toggle('signal-active', activePairs.has(`${switchName}:${path.dataset.pair}`));
  });
}

function updateStatus() {
  if (status) {
    status.textContent = Array.from(positions, ([name, position]) => `${name} P${position}`).join(' · ');
  }
  const allStraight = Array.from(positions.values()).every((position) => position === 1);
  const allCrossed = Array.from(positions.values()).every((position) => position === 2);

  positionButtons.forEach((button) => {
    const position = Number(button.dataset.position);
    const isActive = position === 1 ? allStraight : allCrossed;
    button.classList.toggle('active', isActive);
    button.setAttribute('aria-pressed', String(isActive));
  });
  updateSignalFlow();
}

function setSwitchPosition(switchUnit, position) {
  const name = switchUnit.dataset.switch;
  const isPositionOne = position === 1;

  positions.set(name, position);
  switchUnit.classList.toggle('position-1', isPositionOne);
  switchUnit.classList.toggle('position-2', !isPositionOne);
  switchUnit.setAttribute('aria-pressed', String(position === 2));
  switchUnit.setAttribute('aria-label', `${name}, Position ${position}: ports 2 and 4 connected to ports ${isPositionOne ? '3 and 1' : '1 and 3'}. Activate to toggle only ${name}`);
  updateStatus();
}

function toggleSwitch(switchUnit) {
  const nextPosition = positions.get(switchUnit.dataset.switch) === 1 ? 2 : 1;
  setSwitchPosition(switchUnit, nextPosition);
}

positionButtons.forEach((button) => {
  button.addEventListener('click', () => {
    const position = Number(button.dataset.position);
    switches.forEach((switchUnit) => {
      const name = switchUnit.dataset.switch;
      const isPositionOne = position === 1;
      positions.set(name, position);
      switchUnit.classList.toggle('position-1', isPositionOne);
      switchUnit.classList.toggle('position-2', !isPositionOne);
      switchUnit.setAttribute('aria-pressed', String(position === 2));
      switchUnit.setAttribute('aria-label', `${name}, Position ${position}: ports 2 and 4 connected to ports ${isPositionOne ? '3 and 1' : '1 and 3'}. Activate to toggle only ${name}`);
    });
    updateStatus();
  });
});

switches.forEach((switchUnit) => {
  switchUnit.addEventListener('click', () => toggleSwitch(switchUnit));
  switchUnit.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      toggleSwitch(switchUnit);
    }
  });
});

updateStatus();
