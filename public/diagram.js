(() => {
  const SVG_NS = 'http://www.w3.org/2000/svg';
  const RESISTOR_WIDTH = 132;
  const RESISTOR_HEIGHT = 82;
  const SERIES_GAP = 28;
  const PARALLEL_GAP = 28;
  let nextDiagramId = 0;

  // Associative groups share one layout region. Preserve series order and never
  // change the calculation data supplied by the server.
  function flattenGroups(node) {
    if (node.type === 'resistor') return node;
    const children = node.children.flatMap((child) => {
      const normalized = flattenGroups(child);
      return normalized.type === node.type ? normalized.children : [normalized];
    });
    return { type: node.type, children };
  }

  function measure(node) {
    if (node.type === 'resistor') return { width: RESISTOR_WIDTH, height: RESISTOR_HEIGHT };
    const children = node.children.map(measure);
    if (node.type === 'series') {
      return {
        width: children.reduce((sum, child) => sum + child.width, 0) + SERIES_GAP * (children.length - 1),
        height: Math.max(...children.map((child) => child.height))
      };
    }
    return {
      width: Math.max(...children.map((child) => child.width)),
      height: children.reduce((sum, child) => sum + child.height, 0) + PARALLEL_GAP * (children.length - 1)
    };
  }

  function svgElement(name, attributes = {}) {
    const element = document.createElementNS(SVG_NS, name);
    Object.entries(attributes).forEach(([key, value]) => element.setAttribute(key, String(value)));
    return element;
  }

  function addLine(svg, x1, y1, x2, y2, className = 'wire') {
    svg.append(svgElement('line', { x1, y1, x2, y2, class: className }));
  }

  function addText(svg, x, y, value, className, anchor = 'middle') {
    const text = svgElement('text', { x, y, class: className, 'text-anchor': anchor });
    text.textContent = value;
    svg.append(text);
  }

  // A dot marks a real wire split (three or more directions), not a group's
  // logical endpoint. Nested groups can end in the middle of a straight rail.
  function addJunctions(svg) {
    const wires = [...svg.children].filter((element) => element.getAttribute('class') === 'wire')
      .map((line) => ['x1', 'y1', 'x2', 'y2'].map((name) => Number(line.getAttribute(name))));
    const points = new Map();
    const addPoint = (x, y) => points.set(`${x},${y}`, [x, y]);
    for (const [x1, y1, x2, y2] of wires) {
      addPoint(x1, y1);
      addPoint(x2, y2);
      if (y1 !== y2) continue;
      for (const [a, b, c, d] of wires) {
        if (a === c && a >= Math.min(x1, x2) && a <= Math.max(x1, x2) &&
            y1 >= Math.min(b, d) && y1 <= Math.max(b, d)) addPoint(a, y1);
      }
    }
    for (const [x, y] of points.values()) {
      const directions = new Set();
      for (const [x1, y1, x2, y2] of wires) {
        if (y1 === y2 && y === y1 && x >= Math.min(x1, x2) && x <= Math.max(x1, x2)) {
          if (x > Math.min(x1, x2)) directions.add('left');
          if (x < Math.max(x1, x2)) directions.add('right');
        }
        if (x1 === x2 && x === x1 && y >= Math.min(y1, y2) && y <= Math.max(y1, y2)) {
          if (y > Math.min(y1, y2)) directions.add('up');
          if (y < Math.max(y1, y2)) directions.add('down');
        }
      }
      if (directions.size >= 3) svg.append(svgElement('circle', { cx: x, cy: y, r: 3.5, class: 'junction' }));
    }
  }

  function formatResistance(ohms) {
    if (ohms >= 1_000_000) return `${ohms / 1_000_000} MΩ`;
    if (ohms >= 1_000) return `${ohms / 1_000} kΩ`;
    return `${ohms} Ω`;
  }

  function renderNode(svg, node, x1, x2, y) {
    if (node.type === 'resistor') {
      const middle = (x1 + x2) / 2;
      const halfSymbol = 25;
      const symbolStart = middle - halfSymbol;
      const symbolEnd = middle + halfSymbol;
      addLine(svg, x1, y, symbolStart, y);
      addLine(svg, symbolEnd, y, x2, y);
      const points = [`${symbolStart},${y}`];
      const teeth = 6;
      for (let tooth = 1; tooth < teeth; tooth += 1) {
        const px = symbolStart + ((symbolEnd - symbolStart) * tooth) / teeth;
        const py = y + (tooth % 2 ? -9 : 9);
        points.push(`${px},${py}`);
      }
      points.push(`${symbolEnd},${y}`);
      svg.append(svgElement('polyline', { points: points.join(' '), class: 'resistor-symbol' }));
      addText(svg, middle, y - 20, formatResistance(node.ohms), 'resistor-label');
      return;
    }

    const sizes = node.children.map(measure);
    if (node.type === 'series') {
      const totalWidth = sizes.reduce((sum, size) => sum + size.width, 0) + SERIES_GAP * (sizes.length - 1);
      let cursor = x1 + ((x2 - x1) - totalWidth) / 2;
      addLine(svg, x1, y, cursor, y);
      for (let index = 0; index < node.children.length; index += 1) {
        const childWidth = sizes[index].width;
        const childLeft = cursor;
        const childRight = cursor + childWidth;
        if (index > 0) addLine(svg, childLeft - SERIES_GAP, y, childLeft, y);
        renderNode(svg, node.children[index], childLeft, childRight, y);
        cursor = childRight + SERIES_GAP;
      }
      addLine(svg, cursor - SERIES_GAP, y, x2, y);
      return;
    }

    const totalHeight = sizes.reduce((sum, size) => sum + size.height, 0) + PARALLEL_GAP * (sizes.length - 1);
    const firstY = y - totalHeight / 2 + sizes[0].height / 2;
    const lastY = y + totalHeight / 2 - sizes[sizes.length - 1].height / 2;
    if (sizes.length > 1) {
      addLine(svg, x1, firstY, x1, lastY);
      addLine(svg, x2, firstY, x2, lastY);
    }
    let branchTop = y - totalHeight / 2;
    for (let index = 0; index < node.children.length; index += 1) {
      const childY = branchTop + sizes[index].height / 2;
      renderNode(svg, node.children[index], x1, x2, childY);
      branchTop += sizes[index].height + PARALLEL_GAP;
    }
  }

  function renderCircuitDiagram(circuit, equivalentResistanceOhms, resistorCount) {
    circuit = flattenGroups(circuit);
    nextDiagramId += 1;
    const titleId = `diagram-title-${nextDiagramId}`;
    const descriptionId = `diagram-description-${nextDiagramId}`;
    const size = measure(circuit);
    const paddingX = 45;
    const totalWidth = size.width + paddingX * 2;
    const totalHeight = Math.max(size.height, 82) + 38;
    const terminalStart = paddingX;
    const terminalEnd = totalWidth - paddingX;
    const centerY = totalHeight / 2;
    const svg = svgElement('svg', {
      viewBox: `0 0 ${totalWidth} ${totalHeight}`,
      role: 'img',
      'aria-labelledby': `${titleId} ${descriptionId}`,
      focusable: 'false'
    });

    const title = svgElement('title', { id: titleId });
    title.textContent = `Circuit schematic, ${resistorCount} resistors`;
    const description = svgElement('desc', { id: descriptionId });
    description.textContent = `A ${circuit.type} resistor network with ${resistorCount} components and an equivalent resistance of ${formatResistance(equivalentResistanceOhms)}. Component values are labeled in the schematic.`;
    svg.append(title, description);

    addLine(svg, 16, centerY, terminalStart, centerY);
    addLine(svg, terminalEnd, centerY, totalWidth - 16, centerY);
    svg.append(svgElement('circle', { cx: 16, cy: centerY, r: 4, class: 'terminal' }));
    svg.append(svgElement('circle', { cx: totalWidth - 16, cy: centerY, r: 4, class: 'terminal' }));
    addText(svg, 16, centerY - 12, 'A', 'terminal-label');
    addText(svg, totalWidth - 16, centerY - 12, 'B', 'terminal-label');
    renderNode(svg, circuit, terminalStart, terminalEnd, centerY);
    addJunctions(svg);

    const wrapper = document.createElement('div');
    wrapper.className = 'diagram-scroll';
    wrapper.tabIndex = 0;
    wrapper.setAttribute('role', 'region');
    wrapper.setAttribute('aria-label', 'Circuit schematic. Scroll horizontally if needed.');
    wrapper.append(svg);
    return wrapper;
  }

  window.renderCircuitDiagram = renderCircuitDiagram;
})();
