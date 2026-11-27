export const skillGroups = [
  {
    title: 'Machine Learning',
    roots: ['Machine Learning'],
    layers: [
      ['Machine Learning'],
      ['XGBoost', 'Explainable AI', 'Deep Learning', 'scikit-learn'],
      ['SHAP', 'Computer Vision', 'PyTorch', 'TensorFlow'],
    ],
  },
  {
    title: 'LLMs & Agents',
    roots: ['LLMs'],
    layers: [
      ['LLMs', 'RAG', 'Context Engineering', 'Agent Tracing'],
      ['Vector Search', 'Generative AI', 'Gemini API', 'AI Orchestration'],
      ['NLP', 'AI Agents', 'LangChain', 'LangGraph'],
    ],
  },
  {
    title: 'Full-Stack Development',
    roots: ['Python'],
    layers: [
      ['Backend Development', 'Python'],
      ['FastAPI', 'Full-Stack AI', 'TypeScript'],
      ['React', 'JavaScript'],
    ],
  },
  {
    title: 'Data & Tooling',
    roots: ['PostgreSQL', 'SQLite', 'ChromaDB', 'Docker'],
    layers: [
      ['PostgreSQL', 'Docker', 'ChromaDB'],
      ['SQLite', 'GitHub'],
      ['Git'],
    ],
  },
].map(group => ({ ...group, labels: group.layers.flat() }));

export const skillThoughts = {
  'Machine Learning': 'Hold back some data to see how well a model handles unfamiliar examples.',
  'Deep Learning': 'Check whether a neural network keeps improving on validation data as it trains.',
  'Explainable AI': 'Compare explanations across predictions to see whether the model relies on an irrelevant feature.',
  PyTorch: 'Run one batch through the training loop to check tensor shapes and gradients.',
  TensorFlow: 'Batch and prefetch training data so the next batch is ready when the model needs it.',
  'scikit-learn': 'Fit preprocessing and the model in one pipeline so prediction uses the same transformations.',
  XGBoost: 'Use boosted trees to model interactions between features in tabular data.',
  'Computer Vision': 'Check which objects the model misses when lighting or camera angle changes.',
  SHAP: 'See how each input pushes a prediction above or below the model’s baseline.',
  LLMs: 'Test a prompt against several inputs before depending on its output format.',
  'Generative AI': 'Give the model source material and constraints when asking it to write a draft.',
  'AI Agents': 'Give the model tools it can choose from based on the current task.',
  RAG: 'Retrieve relevant document excerpts and pass them to the model with the question.',
  'Context Engineering': 'Choose which instructions, conversation history, and retrieved passages the model needs for a task.',
  'Agent Tracing': 'Record model calls, tool inputs, and tool results to see where an agent workflow failed.',
  'Vector Search': 'Find passages by comparing a query embedding with indexed document embeddings.',
  NLP: 'Turn text into searchable information by extracting names, places, or topics.',
  'Gemini API': 'Attach an image to a Gemini request so the question has visual context.',
  'AI Orchestration': 'Decide what happens next when a model call or tool step fails.',
  LangGraph: 'Carry shared state between steps so a workflow can branch on an earlier result.',
  LangChain: 'Connect a document retriever, a prompt, and a model in a single workflow.',
  'Full-Stack AI': 'Show people when their request is running and give them a way to retry.',
  'Backend Development': 'Validate incoming requests and return errors the interface can act on.',
  Python: 'Use the same language for preparing data, training models, and serving predictions.',
  FastAPI: 'Use typed request models to validate inputs and generate API docs.',
  React: 'Let component state drive what the page shows while a request is in flight.',
  JavaScript: 'Turn the data returned by an API into the shape the page needs.',
  TypeScript: 'Type the response so the editor can flag incorrect uses of its fields.',
  PostgreSQL: 'Use foreign keys to keep related records consistent as data changes.',
  SQLite: 'Keep structured data in a local file that the app can query with SQL.',
  ChromaDB: 'Index document embeddings so related passages can be found by meaning.',
  Docker: 'Package the app and its dependencies together so they run consistently across environments.',
  Git: 'Keep related changes in a commit so their purpose is clear in the history.',
  GitHub: 'Review changes and check automated test results in a pull request.',
};

export const skillConnections = [
  ['Python', 'Machine Learning'],
  ['Python', 'FastAPI'],
  ['Python', 'PyTorch'],
  ['Machine Learning', 'Deep Learning'],
  ['Machine Learning', 'scikit-learn'],
  ['Machine Learning', 'XGBoost'],
  ['Machine Learning', 'Explainable AI'],
  ['Deep Learning', 'PyTorch'],
  ['Deep Learning', 'TensorFlow'],
  ['Deep Learning', 'Computer Vision'],
  ['Deep Learning', 'LLMs'],
  ['Explainable AI', 'SHAP'],
  ['SHAP', 'XGBoost'],
  ['LLMs', 'NLP'],
  ['LLMs', 'Generative AI'],
  ['LLMs', 'Gemini API'],
  ['LLMs', 'RAG'],
  ['RAG', 'Context Engineering'],
  ['Generative AI', 'AI Agents'],
  ['AI Agents', 'Agent Tracing'],
  ['AI Agents', 'AI Orchestration'],
  ['AI Orchestration', 'LangGraph'],
  ['AI Orchestration', 'LangChain'],
  ['LangChain', 'Vector Search'],
  ['ChromaDB', 'Vector Search'],
  ['LangChain', 'RAG'],
  ['RAG', 'ChromaDB'],
  ['FastAPI', 'Backend Development'],
  ['FastAPI', 'Full-Stack AI'],
  ['Backend Development', 'PostgreSQL'],
  ['Backend Development', 'SQLite'],
  ['Backend Development', 'Docker'],
  ['Full-Stack AI', 'AI Agents'],
  ['Full-Stack AI', 'React'],
  ['React', 'TypeScript'],
  ['React', 'JavaScript'],
  ['TypeScript', 'JavaScript'],
  ['Git', 'GitHub'],
  ['GitHub', 'Docker'],
];

const ragCluster = ['LLMs', 'RAG', 'LangChain', 'ChromaDB'];
const otherSkills = skillGroups.flatMap(group => group.labels).filter(label => !ragCluster.includes(label));
// The cluster starts on a row boundary in the four-, six-, and eight-column maps.
export const skillLabels = [...otherSkills.slice(0, 12), ...ragCluster, ...otherSkills.slice(12)];

export function getSkillMap(columns) {
  const rows = Math.ceil(skillLabels.length / columns);
  const nodes = skillLabels.map((label, index) => ({
    label,
    x: (index % columns + 0.5) / columns * 100,
    y: (Math.floor(index / columns) + 0.5) / rows * 100,
  }));
  return { nodes, links: skillConnections, rows };
}
