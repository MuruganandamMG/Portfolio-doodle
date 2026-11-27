import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as skillsNetwork from './skillsNetwork.js';

const { getSkillMap, skillConnections, skillGroups, skillThoughts } = skillsNetwork;

test('one map contains every skill and connection at every column count', () => {
  const labels = skillGroups.flatMap(group => group.labels);

  for (const columns of [2, 4, 8]) {
    const { nodes, links, rows } = getSkillMap(columns);
    assert.equal(nodes.length, labels.length);
    assert.deepEqual(new Set(nodes.map(node => node.label)), new Set(labels));
    assert.equal(rows, Math.ceil(labels.length / columns));
    assert.deepEqual(links, skillConnections);
    assert.equal(new Set(nodes.map(({ x, y }) => `${x},${y}`)).size, labels.length);
    nodes.forEach(({ x, y }, index) => {
      assert.equal(x, (index % columns + 0.5) / columns * 100);
      assert.equal(y, (Math.floor(index / columns) + 0.5) / rows * 100);
    });
  }
});

test('the primary grid layouts keep the RAG cluster together', () => {
  for (const columns of [4, 6, 8]) {
    const { nodes } = getSkillMap(columns);
    const cluster = nodes.filter(({ label }) => ['LLMs', 'RAG', 'LangChain', 'ChromaDB'].includes(label));
    assert.deepEqual(cluster.map(({ label }) => label), ['LLMs', 'RAG', 'LangChain', 'ChromaDB']);
    assert.ok(cluster.every(({ x, y }, index) => y === cluster[0].y &&
      Math.abs(x - cluster[0].x - index * 100 / columns) < 1e-9), `${columns} columns`);
  }
});

test('each connected skill is listed exactly once across the groups', () => {
  const labels = skillGroups.flatMap(({ labels }) => labels);
  const endpoints = new Set(skillConnections.flat());
  assert.equal(labels.length, endpoints.size);
  assert.deepEqual(new Set(labels), endpoints);
});

test('each group has three skill layers starting from its port', () => {
  for (const { title, labels, layers, roots } of skillGroups) {
    assert.equal(layers?.length, 3, title);
    assert.ok(layers.every(layer => layer.length > 0 && layer.length <= 4), title);
    assert.ok(roots.some(root => layers[0].includes(root)), title);
    assert.deepEqual(layers.flat(), labels, title);
  }
});

test('each skill has one non-empty thought', () => {
  const labels = skillGroups.flatMap(({ labels }) => labels).sort();
  assert.ok(skillThoughts, 'Skill thoughts must be available to the graph');
  assert.deepEqual(Object.keys(skillThoughts).sort(), labels);
  for (const label of labels) {
    const thought = skillThoughts[label];
    assert.ok(typeof thought === 'string' && thought.trim(), `Missing thought for ${label}`);
  }
});

test('each skill can be reached from its group port through local connections', () => {
  for (const { title, labels, roots } of skillGroups) {
    const local = skillConnections.filter(pair => pair.every(label => labels.includes(label)));
    const reached = new Set(roots);
    for (const label of reached) {
      for (const [from, to] of local) {
        if (from === label) reached.add(to);
        if (to === label) reached.add(from);
      }
    }
    assert.deepEqual(reached, new Set(labels), title);
  }
});
