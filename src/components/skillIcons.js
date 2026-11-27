import {
  faBrain, faChartBar, faChartLine, faCode, faCommentDots, faComments, faCube,
  faEye, faImages, faLayerGroup, faListAlt, faProjectDiagram, faRobot, faRoute, faSearch, faServer, faStar,
} from '@fortawesome/free-solid-svg-icons';

export const skillLogos = {
  ChromaDB: 'chroma',
  Docker: 'docker',
  FastAPI: 'fastapi',
  'Gemini API': 'gemini',
  Git: 'git',
  GitHub: 'github',
  JavaScript: 'javascript',
  LangChain: 'langchain',
  PostgreSQL: 'postgresql',
  Python: 'python',
  PyTorch: 'pytorch',
  React: 'react',
  'scikit-learn': 'scikitlearn',
  SQLite: 'sqlite',
  TensorFlow: 'tensorflow',
  TypeScript: 'typescript',
};

export const skillGlyphs = {
  'Machine Learning': [faBrain, '#4060c6'],
  XGBoost: [faChartLine, '#1680a9'],
  'Explainable AI': [faEye, '#285dba'],
  'Deep Learning': [faLayerGroup, '#435fbb'],
  SHAP: [faChartBar, '#137e82'],
  'Computer Vision': [faImages, '#2672ae'],
  LLMs: [faComments, '#253956'],
  RAG: [faLayerGroup, '#118fba'],
  'Context Engineering': [faListAlt, '#253956'],
  'Agent Tracing': [faRoute, '#28688c'],
  'Vector Search': [faSearch, '#146f9a'],
  'Generative AI': [faStar, '#405cc0'],
  'AI Orchestration': [faProjectDiagram, '#28688c'],
  NLP: [faCommentDots, '#1b70aa'],
  'AI Agents': [faRobot, '#2358ba'],
  LangGraph: [faProjectDiagram, '#28798c'],
  'Backend Development': [faServer, '#486187'],
  'Full-Stack AI': [faCode, '#405cc0'],
};

export const fallbackSkillGlyph = faCube;
