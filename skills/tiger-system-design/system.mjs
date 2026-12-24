// Draws the system of a project as pictures, from the facts in docs/agent/system.json.
// usage: node system.mjs docs/agent/system.json docs/human/system.html
import { existsSync, readFileSync, writeFileSync } from "node:fs";

const [factsFile, pageFile] = process.argv.slice(2);
const KINDS = {
  person: ["👤", "#475569"], browser: ["🌐", "#2563eb"], phone: ["📱", "#2563eb"], frontend: ["🖥️", "#2563eb"],
  dns: ["🧭", "#0891b2"], cdn: ["🚀", "#0891b2"], firewall: ["🛡️", "#dc2626"], balancer: ["⚖️", "#0891b2"], proxy: ["🚪", "#0891b2"],
  backend: ["⚙️", "#7c3aed"], worker: ["🔁", "#7c3aed"], job: ["⏰", "#7c3aed"], program: ["🧩", "#7c3aed"], model: ["🧠", "#7c3aed"],
  database: ["🗄️", "#15803d"], cache: ["⚡", "#15803d"], queue: ["📨", "#15803d"], storage: ["🪣", "#15803d"], file: ["📁", "#15803d"], table: ["▦", "#15803d"],
  secret: ["🔑", "#b45309"], signin: ["🔐", "#b45309"], mail: ["✉️", "#b45309"], service: ["☁️", "#b45309"], logs: ["📜", "#475569"], monitor: ["📈", "#475569"],
};
const WIRE_COLORS = ["#2563eb", "#c2410c", "#15803d", "#7c3aed", "#be123c", "#0e7490", "#a16207", "#475569"];
const LINE_HEIGHT = 17;
const BOX_CHARS = 36;
const CARD_CHARS = 30;
const CHAR_WIDTH = 6.9;
const GAP = 26;

const facts = JSON.parse(readFileSync(factsFile, "utf8"));
const problems = problemsOf(facts);
if (problems.length > 0) {
  console.error(problems.join("\n"));
  process.exit(1);
}
const pictures = [
  { id: "system", title: "The whole system", lead: "From the network at the top to the last service at the bottom. A card on an arrow says how the two parts talk.", svg: systemPicture(facts) },
  ...(facts.checks?.length ? [{ id: "checks", title: "What a request passes", lead: "Every check in order. A request that fails one goes down to the red answer and no further.", svg: checksPicture(facts) }] : []),
  ...(facts.journeys ?? []).map((journey, index) => ({ id: `journey-${index + 1}`, title: journey.name, lead: "Step by step, from top to bottom.", svg: journeyPicture(journey, facts.parts) })),
  ...(facts.tables?.length ? [{ id: "data", title: "What is stored", lead: "Every table with its columns. An arrow goes from a column to the table it points to.", svg: tablesPicture(facts.tables) }] : []),
];
writeFileSync(pageFile, page(facts.title, pictures));
writeFileSync(pageFile.replace(/\.html$/, ".svg"), pictures[0].svg);

function problemsOf({ zones, parts, links, checks = [], journeys = [], tables = [] }) {
  const found = [];
  const partIds = new Set(parts.map((part) => part.id));
  const zoneIds = new Set(zones.map((zone) => zone.id));
  const known = (id, where) => partIds.has(id) || found.push(`no part "${id}", named in ${where}`);
  for (const part of parts) {
    if (!zoneIds.has(part.zone)) found.push(`no zone "${part.zone}", named in part "${part.id}"`);
    if (!KINDS[part.kind]) found.push(`part "${part.id}" has kind "${part.kind}", use one of: ${Object.keys(KINDS).join(", ")}`);
    if (!links.some((link) => link.from === part.id || link.to === part.id)) found.push(`nothing goes to or from part "${part.id}"`);
  }
  for (const link of links) known(link.from, "a link") && known(link.to, "a link");
  for (const check of checks) known(check.at, `check "${check.name}"`);
  for (const journey of journeys) for (const step of journey.steps) known(step.from, `journey "${journey.name}"`) && known(step.to, `journey "${journey.name}"`);
  const tableNames = new Set(tables.map((table) => table.name));
  for (const table of tables) for (const column of table.columns) if (column.to && !tableNames.has(column.to)) found.push(`no table "${column.to}", named in ${table.name}.${column.name}`);
  for (const item of [...parts, ...links, ...checks, ...tables]) {
    const name = item.name ?? `${item.from} to ${item.to}`;
    if (!item.source) found.push(`"${name}" has no source: the file or the answer that shows it`);
    else if (/^[\w./-]+\.\w+$/.test(item.source) && !existsSync(item.source)) found.push(`"${name}" has a source that is not there: ${item.source}`);
  }
  return found;
}

function systemPicture({ zones, parts, links }) {
  const nodes = parts.map((part) => ({ id: part.id, zone: part.zone, ...boxOf(part.kind, part.name, part.facts) }));
  const edges = links.map((link) => edgeOf(link.from, link.to, link.name, link.facts, parts.findIndex((part) => part.id === link.from)));
  return layeredPicture(zones, nodes, edges);
}

function tablesPicture(tables) {
  const nodes = tables.map((table) => ({ id: table.name, zone: "data", ...boxOf("table", table.name, table.columns.map((column) => `${column.key ? "🔑 " : ""}${column.name}: ${column.why}`)) }));
  const edges = tables.flatMap((table, index) => table.columns.filter((column) => column.to).map((column) => edgeOf(table.name, column.to, column.name, [], index)));
  return layeredPicture([{ id: "data", name: "Database" }], nodes, edges);
}

function edgeOf(from, to, name, lines, index) {
  const color = WIRE_COLORS[index % WIRE_COLORS.length];
  return { from, to, color, card: cardOf(name, lines, color) };
}

function boxOf(kind, name, lines = []) {
  const [icon, color] = KINDS[kind];
  const title = wrapped(name, BOX_CHARS - 6);
  const body = lines.flatMap((line) => bullets(line, BOX_CHARS));
  const width = Math.max(150, 24 + CHAR_WIDTH * Math.max(...title.map((line) => length(line) * 1.15 + 5), ...body.map((line) => length(line.text) + 2)));
  const headHeight = 16 + title.length * 19;
  const height = headHeight + (body.length ? 12 + body.length * LINE_HEIGHT : 0);
  const draw = (x, y) => [
    `<rect x="${x}" y="${y}" width="${width}" height="${height}" rx="10" fill="#fff" stroke="${color}" stroke-width="2"/>`,
    `<path d="M${x} ${y + headHeight}V${y + 10}a10 10 0 0 1 10-10h${width - 20}a10 10 0 0 1 10 10v${headHeight - 10}z" fill="${color}"/>`,
    `<text x="${x + 11}" y="${y + 25}" font-size="17">${icon}</text>`,
    ...title.map((line, index) => `<text x="${x + 38}" y="${y + 24 + index * 19}" font-size="14.5" font-weight="700" fill="#fff">${escaped(line)}</text>`),
    ...body.map((line, index) => bulletText(line, x + 12, y + headHeight + 19 + index * LINE_HEIGHT)),
  ].join("");
  return { width, height, draw };
}

function cardOf(name, lines = [], color) {
  const title = wrapped(name, CARD_CHARS);
  const body = lines.flatMap((line) => bullets(line, CARD_CHARS));
  const width = 20 + CHAR_WIDTH * Math.max(...title.map((line) => length(line) * 1.08), ...body.map((line) => length(line.text) + 2));
  const height = 12 + title.length * LINE_HEIGHT + body.length * 16;
  const draw = (x, y) => [
    `<rect x="${x}" y="${y}" width="${width}" height="${height}" rx="7" fill="#fffbeb" stroke="${color}" stroke-width="1.5"/>`,
    ...title.map((line, index) => `<text x="${x + 10}" y="${y + 18 + index * LINE_HEIGHT}" font-size="12.5" font-weight="700" fill="#78350f">${escaped(line)}</text>`),
    ...body.map((line, index) => bulletText(line, x + 9, y + 18 + title.length * LINE_HEIGHT + index * 16)),
  ].join("");
  return { width, height, draw };
}

// Rows hold the parts, the space between two rows holds the cards of the arrows that cross it.
// An arrow that crosses a whole row gets an empty slot in it, so it never runs through a box.
function layeredPicture(zones, nodes, edges) {
  const rowOf = rowsOf(zones, nodes, edges);
  const layers = [];
  const put = (layer, item) => { (layers[layer] ??= []).push(item); return item; };
  for (const node of nodes) put(2 * rowOf.get(node.id), Object.assign(node, { near: [], above: [], below: [] }));
  const byId = new Map(nodes.map((node) => [node.id, node]));
  const wires = edges.map(({ from, to, color, card }) => {
    const upwards = rowOf.get(from) > rowOf.get(to);
    const [start, end] = upwards ? [byId.get(to), byId.get(from)] : [byId.get(from), byId.get(to)];
    const [first, last] = [2 * rowOf.get(start.id), 2 * rowOf.get(end.id)];
    const chain = [put(first + 1, { ...card, near: [] })];
    for (let layer = first + 2; layer < last; layer++) chain.push(put(layer, { width: 14, height: 0, near: [] }));
    const path = [start, ...chain, end];
    for (let index = 1; index < path.length; index++) { path[index - 1].near.push(path[index]); path[index].near.push(path[index - 1]); }
    const wire = { start, end, chain, color, upwards, sameRow: first === last };
    start.below.push(wire);
    (wire.sameRow ? end.below : end.above).push(wire);
    return wire;
  });
  for (let index = 0; index < layers.length; index++) layers[index] ??= [];
  settle(layers);
  const bands = placeDown(layers, zones, nodes, rowOf);
  const items = layers.flat();
  const right = Math.max(...items.map((item) => item.x + item.width)) + 34;
  const bottom = Math.max(...bands.map((band) => band.y + band.height), ...items.map((item) => item.y + item.height)) + 16;
  return svg(right, bottom, [
    ...bands.map((band) => bandShape(band, right)),
    ...wires.map((wire) => `<g class="link">${wireShape(wire)}${wire.chain[0].draw(wire.chain[0].x, wire.chain[0].y)}</g>`),
    ...nodes.map((node) => node.draw(node.x, node.y)),
  ]);
}

function rowsOf(zones, nodes, edges) {
  const row = new Map();
  let next = 0;
  for (const zone of zones) {
    const members = nodes.filter((node) => node.zone === zone.id).map((node) => node.id);
    const inside = edges.filter((edge) => edge.from !== edge.to && members.includes(edge.from) && members.includes(edge.to));
    const depth = (id, seen) => Math.max(0, ...inside.filter((edge) => edge.to === id && !seen.includes(edge.from)).map((edge) => 1 + depth(edge.from, [...seen, edge.from])));
    const depths = members.map((id) => depth(id, [id]));
    members.forEach((id, index) => row.set(id, next + depths[index]));
    if (members.length > 0) next += 1 + Math.max(...depths);
  }
  return row;
}

function settle(layers) {
  for (const layer of layers) spread(layer, () => 0);
  for (let round = 0; round < 24; round++) {
    const order = round % 2 === 0 ? layers : [...layers].reverse();
    for (const layer of order) {
      const wish = new Map(layer.map((item) => [item, item.near.length ? average(item.near.map(middle)) : middle(item)]));
      layer.sort((a, b) => wish.get(a) - wish.get(b));
      spread(layer, (item) => wish.get(item) - item.width / 2);
    }
  }
  const left = Math.min(...layers.flat().map((item) => item.x));
  for (const item of layers.flat()) item.x += 190 - left;
}

function spread(layer, wishedLeft) {
  let free = -Infinity;
  for (const item of layer) {
    item.x = Math.max(free, wishedLeft(item));
    free = item.x + item.width + GAP;
  }
  if (layer.length > 0) {
    const shift = average(layer.map((item) => item.x - wishedLeft(item)));
    for (const item of layer) item.x -= shift;
  }
}

function placeDown(layers, zones, nodes, rowOf) {
  let y = 34;
  layers.forEach((layer, index) => {
    const height = Math.max(index % 2 === 0 ? 0 : 24, ...layer.map((item) => item.height));
    for (const item of layer) {
      item.row = height;
      item.y = item.draw && index % 2 === 1 ? y + (height - item.height) / 2 : y;
    }
    y += height + 34;
  });
  return zones.map((zone) => {
    const members = nodes.filter((node) => node.zone === zone.id);
    if (members.length === 0) return null;
    const top = Math.min(...members.map((node) => node.y)) - 18;
    return { y: top, height: Math.max(...members.map((node) => node.y + node.height)) + 18 - top, zone };
  }).filter(Boolean);
}

function bandShape({ y, height, zone }, right) {
  const lines = [
    ...wrapped(zone.name, 17).map((text) => [text, 'font-size="14.5" font-weight="700" fill="#334155"']),
    ...(zone.inside ? wrapped(`in ${zone.inside}`, 21) : []).map((text) => [text, 'font-size="12.5" font-weight="600" fill="#475569"']),
    ...(zone.note ? wrapped(zone.note, 23) : []).map((text) => [text, 'font-size="12" fill="#64748b"']),
  ];
  return [
    `<rect x="14" y="${y}" width="${right - 28}" height="${height}" rx="16" fill="#f1f5f9" stroke="#94a3b8" stroke-dasharray="7 5"/>`,
    ...lines.map(([text, look], index) => `<text x="28" y="${y + 26 + index * 17}" ${look}>${escaped(text)}</text>`),
  ].join("");
}

function wireShape({ start, end, chain, color, upwards, sameRow }) {
  const [card, ...slots] = chain;
  const line = (path, ends = "") => `<path d="${path}" class="wire" stroke="${color}" ${ends}/>`;
  const arrow = `marker-end="url(#arrow-${color.slice(1)})"`;
  const out = port(start, start.below, chain);
  const leaves = `M${out} ${start.y + start.height}V${start.y + start.row}`;
  if (sameRow) {
    const into = port(end, end.below, chain);
    const [low, foot] = [end.y + end.row + 2, end.y + end.height + 2];
    return line(leaves + bend(out, start.y + start.row, middle(card) - 8, card.y))
      + line(`M${middle(card) + 8} ${card.y}${bend(middle(card) + 8, card.y, into, low)}${low > foot ? `V${foot}` : ""}`, arrow);
  }
  const back = `marker-start="url(#arrow-back-${color.slice(1)})"`;
  const shapes = [line((start.row > start.height ? leaves : `M${out} ${start.y + start.height}`) + bend(out, start.y + start.row, middle(card), card.y), upwards ? back : "")];
  let path = `M${middle(card)} ${card.y + card.height}`;
  let [x, y] = [middle(card), card.y + card.height];
  for (const slot of slots) {
    path += `${bend(x, y, middle(slot), slot.y)}v${slot.row}`;
    [x, y] = [middle(slot), slot.y + slot.row];
  }
  return [...shapes, line(path + bend(x, y, port(end, end.above, chain), end.y), upwards ? "" : arrow)].join("");
}

function port(node, wires, chain) {
  const sorted = wires.map((wire) => wire.chain).sort((a, b) => middle(nearest(a, node, wires)) - middle(nearest(b, node, wires)));
  return node.x + (node.width * (sorted.indexOf(chain) + 1)) / (wires.length + 1);
}

function nearest(chain, node, wires) {
  return chain.at(wires === node.above ? -1 : 0);
}

function bend(x1, y1, x2, y2) {
  const depth = Math.max(12, Math.abs(y2 - y1) / 2) * Math.sign(y2 - y1 || 1);
  return `C${x1} ${y1 + depth} ${x2} ${y2 - depth} ${x2} ${y2}`;
}

function checksPicture({ checks, parts }) {
  const perRow = 5;
  const width = 250;
  const cards = checks.map((check) => ({ ...check, place: parts.find((part) => part.id === check.at).name, body: (check.facts ?? []).flatMap((line) => bullets(line, 32)), answer: wrapped(check.refused, 30) }));
  const bodyRows = Math.max(...cards.map((card) => card.body.length));
  const answerRows = Math.max(...cards.map((card) => card.answer.length));
  const cardHeight = 62 + bodyRows * LINE_HEIGHT;
  const rowHeight = cardHeight + 62 + answerRows * 16;
  const shapes = cards.flatMap((card, index) => {
    const x = 24 + (index % perRow) * (width + 46);
    const y = 24 + Math.floor(index / perRow) * (rowHeight + 34);
    const downTo = y + cardHeight + 30;
    const lastInRow = index % perRow === perRow - 1;
    const next = index === cards.length - 1 ? "" : lastInRow
      ? `<path d="M${x + width} ${y + 34}h14V${y + rowHeight + 17}H12V${y + rowHeight + 34 + 34}h12" class="pass" marker-end="url(#arrow-pass)"/>`
      : `<path d="M${x + width} ${y + 34}h42" class="pass" marker-end="url(#arrow-pass)"/>`;
    return [
      next,
      `<rect x="${x}" y="${y}" width="${width}" height="${cardHeight}" rx="10" fill="#f0fdf4" stroke="#16a34a" stroke-width="2"/>`,
      `<circle cx="${x + 22}" cy="${y + 24}" r="13" fill="#16a34a"/><text x="${x + 22}" y="${y + 29}" font-size="13" font-weight="700" fill="#fff" text-anchor="middle">${index + 1}</text>`,
      `<text x="${x + 43}" y="${y + 22}" font-size="14" font-weight="700" fill="#14532d">${escaped(card.name)}</text>`,
      `<text x="${x + 43}" y="${y + 38}" font-size="11.5" fill="#64748b">in ${escaped(card.place)}</text>`,
      ...card.body.map((line, row) => bulletText(line, x + 12, y + 62 + row * LINE_HEIGHT)),
      `<path d="M${x + width / 2} ${y + cardHeight}V${downTo - 3}" class="stop" marker-end="url(#arrow-stop)"/>`,
      `<rect x="${x + 14}" y="${downTo}" width="${width - 28}" height="${14 + card.answer.length * 16}" rx="7" fill="#fef2f2" stroke="#dc2626"/>`,
      ...card.answer.map((line, row) => `<text x="${x + 24}" y="${downTo + 19 + row * 16}" font-size="12.5" fill="#991b1b">${escaped(line)}</text>`),
    ];
  });
  return svg(24 + Math.min(perRow, cards.length) * (width + 46), 24 + Math.ceil(cards.length / perRow) * (rowHeight + 34), shapes);
}

function journeyPicture({ steps }, parts) {
  const used = parts.filter((part) => steps.some((step) => step.from === part.id || step.to === part.id));
  const spread = 235;
  const centre = new Map(used.map((part, index) => [part.id, 120 + index * spread]));
  let y = 96;
  const arrows = steps.flatMap((step, index) => {
    const [x1, x2] = [centre.get(step.from), centre.get(step.to)];
    const itself = x1 === x2;
    const text = wrapped(`${index + 1}. ${step.text}`, itself ? 32 : Math.max(30, Math.floor((Math.abs(x2 - x1) - 26) / 6.4)));
    const textX = itself ? x1 + 30 : Math.min(x1, x2) + 13;
    const lines = text.map((line, row) => `<text x="${textX}" y="${y + 14 + row * 16}" font-size="12.5" fill="#0f172a" class="onwire">${escaped(line)}</text>`);
    y += 14 + text.length * 16;
    const shape = itself ? `<path d="M${x1} ${y - text.length * 16}h20v${text.length * 16}h-17" class="wire" stroke="#475569" marker-end="url(#arrow-475569)"/>` : `<path d="M${x1} ${y}H${x2 + (x2 > x1 ? -3 : 3)}" class="wire" stroke="#475569" ${step.answer ? 'stroke-dasharray="6 4"' : ""} marker-end="url(#arrow-475569)"/>`;
    y += 14;
    return [shape, ...lines];
  });
  const heads = used.map((part) => {
    const [icon, color] = KINDS[part.kind];
    const x = centre.get(part.id);
    const name = wrapped(part.name, 21).slice(0, 2);
    return [
      `<path d="M${x} 74V${y + 10}" stroke="${color}" stroke-width="1.5" stroke-dasharray="3 5"/>`,
      `<rect x="${x - 100}" y="18" width="200" height="56" rx="10" fill="${color}"/><text x="${x - 88}" y="52" font-size="19">${icon}</text>`,
      ...name.map((line, row) => `<text x="${x - 58}" y="${(name.length === 1 ? 51 : 43) + row * 17}" font-size="13" font-weight="700" fill="#fff">${escaped(line)}</text>`),
    ].join("");
  });
  const lastText = steps.at(-1).from === steps.at(-1).to ? 210 : 0;
  return svg(120 + (used.length - 1) * spread + 130 + lastText, y + 24, [...heads, ...arrows]);
}

function svg(width, height, shapes) {
  const arrow = (id, color, turned) => `<marker id="${id}" viewBox="0 0 10 10" refX="${turned ? 1 : 9}" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto"><path d="${turned ? "M10 0L0 5L10 10z" : "M0 0L10 5L0 10z"}" fill="${color}"/></marker>`;
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${Math.ceil(width)} ${Math.ceil(height)}" width="${Math.ceil(width)}" height="${Math.ceil(height)}" font-family="Segoe UI, Noto Sans Thai, Helvetica, Arial, sans-serif">`,
    "<style>.wire{fill:none;stroke-width:1.8}.link:hover .wire{stroke-width:4.5}.pass{fill:none;stroke:#16a34a;stroke-width:3}.stop{fill:none;stroke:#dc2626;stroke-width:2}.onwire{paint-order:stroke;stroke:#fff;stroke-width:4px}</style>",
    `<defs>${WIRE_COLORS.map((color) => arrow(`arrow-${color.slice(1)}`, color) + arrow(`arrow-back-${color.slice(1)}`, color, true)).join("")}${arrow("arrow-pass", "#16a34a")}${arrow("arrow-stop", "#dc2626")}</defs>`,
    `<rect width="100%" height="100%" fill="#fff"/>`,
    ...shapes,
    "</svg>",
  ].join("\n");
}

function page(title, drawn) {
  return `<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escaped(title)}</title>
<style>
body{margin:0;font:16px/1.5 "Segoe UI",Helvetica,Arial,sans-serif;color:#0f172a;background:#e2e8f0}
header{position:sticky;top:0;background:#0f172a;color:#fff;padding:12px 20px;display:flex;flex-wrap:wrap;gap:6px 18px;align-items:baseline;z-index:1}
header b{font-size:18px}header a{color:#bfdbfe}
section{margin:20px;background:#fff;border-radius:14px;padding:16px 18px}
h2{margin:0}p{margin:2px 0 12px;color:#475569}
.picture{overflow:auto;border:1px solid #cbd5e1;border-radius:10px;cursor:zoom-in}
.picture svg{display:block;max-width:100%;height:auto}
.picture.full{cursor:zoom-out}.picture.full svg{max-width:none}
</style>
<header><b>${escaped(title)}</b>${drawn.map((picture) => `<a href="#${picture.id}">${escaped(picture.title)}</a>`).join("")}<span>Click a picture to see it full size</span></header>
${drawn.map((picture) => `<section id="${picture.id}"><h2>${escaped(picture.title)}</h2><p>${escaped(picture.lead)}</p><div class="picture" onclick="this.classList.toggle('full')">${picture.svg}</div></section>`).join("\n")}
</html>
`;
}

function bulletText({ text, label, first }, x, y) {
  const shown = label ? `<tspan font-weight="700">${escaped(label)}</tspan>${escaped(text.slice(label.length))}` : escaped(text);
  return `<text x="${x + (first ? 0 : 8)}" y="${y}" font-size="12.5" fill="#1e293b">${shown}</text>`;
}

function bullets(line, chars) {
  const label = line.match(/^[^:]{1,24}:(?= )/)?.[0];
  return wrapped(line, chars).map((text, index) => ({ text, first: index === 0, label: index === 0 && label && text.startsWith(label) ? label : "" }));
}

function wrapped(text, chars) {
  const lines = [""];
  for (const word of text.split(" ").flatMap((long) => long.match(new RegExp(`.{1,${chars}}`, "gu")) ?? [])) {
    const longer = lines.at(-1) ? `${lines.at(-1)} ${word}` : word;
    if (length(longer) <= chars) lines[lines.length - 1] = longer;
    else lines.push(word);
  }
  return lines;
}

function length(text) { return [...text.replace(/\p{M}/gu, "")].length; }
function middle(item) { return item.x + item.width / 2; }
function average(numbers) { return numbers.reduce((sum, number) => sum + number, 0) / numbers.length; }
function escaped(text) { return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
