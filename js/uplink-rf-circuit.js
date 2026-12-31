const diagram = document.getElementById('uplink-diagram');
const status = document.getElementById('position-status');
const switches = Array.from(document.querySelectorAll('.switch-unit'));
const positionButtons = document.querySelectorAll('.position-button');
const positions = new Map(switches.map((unit) => [unit.dataset.switch, 1]));

const fixedConnections = [
  ['RF1', 'CONV1', 'input-1'],
  ['CONV1', 'HPA1', 'converter-1'],
  ['HPA1', 'SW1-P2', 'hpa-1'],
  ['RF2', 'CONV2', 'input-2'],
  ['CONV2', 'HPA2', 'converter-2'],
  ['HPA2', 'SW1-P4', 'hpa-2'],
  ['SW1-P1', 'COUPLER1', 'sw1-coupler-1'],
  ['SW1-P3', 'SW2-P4', 'sw1-sw2'],
  ['SW2-P1', 'DUMMY', 'sw2-dummy'],
  ['SW2-P2', 'TERM', 'sw2-term'],
  ['SW2-P3', 'COUPLER2', 'sw2-coupler-2'],
  ['COUPLER1', 'DIPLEXER', 'diplexer-feed-1'],
  ['COUPLER2', 'DIPLEXER', 'diplexer-feed-2'],
  ['DIPLEXER', 'OUTPUT', 'output-link']
].map(([from, to, link]) => ({ from, to, link }));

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
  const edges = [...fixedConnections];
  switches.forEach((unit) => {
    const name = unit.dataset.switch;
    const connections = positions.get(name) === 1
      ? [['P3', 'P4'], ['P2', 'P1']]
      : [['P3', 'P2'], ['P4', 'P1']];
    connections.forEach(([firstPort, secondPort]) => {
      edges.push({
        from: `${name}-${firstPort}`,
        to: `${name}-${secondPort}`,
        switchName: name,
        route: positions.get(name) === 1 ? 'straight' : 'cross'
      });
    });
  });

  const routes = ['RF1', 'RF2'].flatMap((source) =>
    ['OUTPUT', 'TERM', 'DUMMY']
      .map((target) => findRoute(source, target, edges))
      .filter(Boolean)
  );
  const activeLinks = new Set(routes.flatMap((route) =>
    route.filter((edge) => edge.link).map((edge) => edge.link)
  ));
  const activeSwitchRoutes = new Set(routes.flatMap((route) =>
    route.filter((edge) => edge.switchName).map((edge) => `${edge.switchName}:${edge.route}`)
  ));

  diagram.querySelectorAll('.signal-flow[data-link]').forEach((path) => {
    path.classList.toggle('is-active', activeLinks.has(path.dataset.link));
  });
  diagram.querySelectorAll('.switch-route[data-switch-route]').forEach((path) => {
    const name = path.closest('.switch-unit').dataset.switch;
    path.classList.toggle('signal-active', activeSwitchRoutes.has(`${name}:${path.dataset.switchRoute}`));
  });
}

function updateStatus() {
  status.textContent = Array.from(positions, ([name, position]) => `${name} P${position}`).join(' · ');
  const allStraight = Array.from(positions.values()).every((position) => position === 1);
  const allCrossed = Array.from(positions.values()).every((position) => position === 2);

  positionButtons.forEach((button) => {
    const position = Number(button.dataset.position);
    const active = position === 1 ? allStraight : allCrossed;
    button.classList.toggle('active', active);
    button.setAttribute('aria-pressed', String(active));
  });
  updateSignalFlow();
}

function setPosition(unit, position) {
  const name = unit.dataset.switch;
  positions.set(name, position);
  unit.classList.toggle('position-1', position === 1);
  unit.classList.toggle('position-2', position === 2);
  unit.setAttribute('aria-pressed', String(position === 2));
  unit.setAttribute('aria-label', `${name}, Position ${position}: ${position === 1 ? 'ports 3–4 and 2–1 are connected' : 'ports 3–2 and 4–1 are connected'}. Activate to toggle ${name}`);
  updateStatus();
}

switches.forEach((unit) => {
  unit.addEventListener('click', () => setPosition(unit, positions.get(unit.dataset.switch) === 1 ? 2 : 1));
  unit.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      setPosition(unit, positions.get(unit.dataset.switch) === 1 ? 2 : 1);
    }
  });
});

positionButtons.forEach((button) => {
  button.addEventListener('click', () => {
    const position = Number(button.dataset.position);
    switches.forEach((unit) => setPosition(unit, position));
  });
});

updateStatus();
