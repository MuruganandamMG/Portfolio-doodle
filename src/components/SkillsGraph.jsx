import { useEffect, useMemo, useRef, useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import LightTunnel, { getLightTunnelPoint } from './LightTunnel';
import ParticleText from './ParticleText';
import Particles from '../utils/particles';
import { getGraphPath, getSkillRoutes } from '../utils/skillGraphGeometry';
import { getSkillsProgress } from '../utils/skillsScroll';
import { skillConnections, skillLabels } from './skillsNetwork';
import { fallbackSkillGlyph, skillGlyphs, skillLogos } from './skillIcons';
import './SkillsGraph.scss';

const title = 'AI Systems';
const featuredSkill = 'RAG';
const tunnelSettings = { cableCount: 42, size: 1.35, waviness: 0.68, variation: 0 };
const initialScene = { ...getSkillsProgress(1, 2, 1, false), still: false };
const skillAnchors = {
  'Machine Learning': [8, 6], XGBoost: [29, 5], 'Deep Learning': [49, 10],
  'scikit-learn': [68, 6], SHAP: [89, 8], LLMs: [33, 35],
  'Computer Vision': [24, 19], PyTorch: [41, 23], TensorFlow: [61, 23],
  'Explainable AI': [80, 21], 'Vector Search': [6, 28], 'Generative AI': [15, 43],
  RAG: [42, 47], 'Gemini API': [49, 36], 'AI Orchestration': [70, 38], NLP: [91, 38],
  'AI Agents': [5, 55], 'Backend Development': [67, 49], Python: [87, 54],
  'Context Engineering': [7, 65], 'Agent Tracing': [83, 66],
  LangGraph: [1, 76], FastAPI: [68, 66], 'Full-Stack AI': [80, 79],
  LangChain: [27, 59], React: [42, 77], TypeScript: [24, 82],
  JavaScript: [56, 83], ChromaDB: [54, 59], PostgreSQL: [2, 94],
  Docker: [25, 96], SQLite: [44, 94], GitHub: [69, 96], Git: [89, 95],
};
const skillOffsets = [
  [-0.3, 0.5], [0.6, -0.75], [0.15, 0.85], [-0.65, -0.35], [0.5, 0.35], [-0.15, -0.85],
  [0.55, -0.15], [-0.45, 0.65], [0.2, -0.7], [-0.7, 0.25], [0.75, 0.8], [-0.3, -0.5],
  [-0.55, 0.7], [0.7, 0.1], [-0.2, -0.85], [0.35, 0.85], [-0.5, -0.3], [0.25, 0.4],
  [0.4, -0.7], [-0.3, 0.8], [0.75, -0.25], [-0.6, 0.45], [0.2, -0.8], [-0.5, 0.05],
  [0.15, 0.75], [0.55, -0.75], [-0.7, 0.35], [0.35, -0.45], [-0.2, 0.85], [0.25, -0.3],
  [-0.65, -0.55], [0.55, 0.5],
];

export default function SkillsGraph({ hero }) {
  const section = useRef(null);
  const stage = useRef(null);
  const graph = useRef(null);
  const plot = useRef(null);
  const [scene, setScene] = useState(initialScene);
  const [layout, setLayout] = useState(null);
  const [selected, setSelected] = useState(null);
  const [graphFocused, setGraphFocused] = useState(false);
  const titleInteractive = !scene.still && scene.title >= 0.72 && scene.handoff === 0;
  const graphInteractive = graphFocused || scene.bloom >= 0.65;
  const showGraph = graphFocused || (selected !== null && graphInteractive);
  const showScene = !scene.still && !showGraph;
  const activeSkill = selected ?? featuredSkill;
  const connected = useMemo(() => skillConnections
    .filter(labels => labels.includes(activeSkill))
    .map(labels => labels.find(label => label !== activeSkill)), [activeSkill]);
  const activeWires = useMemo(() => {
    if (!layout) return [];
    return getSkillRoutes(layout.nodes.get(activeSkill), connected.map(label => layout.nodes.get(label)),
      [...layout.nodes.values()], layout.plotWidth, layout.plotHeight, layout.constellation ? 12 : 5)
      .flatMap((wire, index) => wire ? [{ ...wire, id: connected[index] }] : []);
  }, [layout, connected, activeSkill]);

  const width = layout?.width ?? 1;
  const height = layout?.height || 1;
  const point = useMemo(() => (index, radius) => getLightTunnelPoint(index, radius, width, height, tunnelSettings), [width, height]);
  const fibers = useMemo(() => Array.from({ length: 14 }, (_, index) =>
    radius => point(index * 3, radius)), [point]);
  const fallbackStrands = useMemo(() => Array.from({ length: 28 }, (_, index) => getGraphPath(
    Array.from({ length: 40 }, (_, step) => point(Math.floor(index * 1.5), 0.02 + step / 39))
  )), [point]);

  useEffect(() => {
    const heroElement = hero.current;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0;
    let firstRowOffset = 0;

    const update = () => {
      frame = 0;
      const { top, height: sectionHeight } = section.current.getBoundingClientRect();
      const viewportHeight = document.documentElement.clientHeight;
      const field = graph.current.getBoundingClientRect();
      const still = motion.matches;
      // Finish the reveal by the time the first row reaches the middle of the viewport.
      const revealLead = Math.max(0, viewportHeight / 2 - firstRowOffset);
      const progress = getSkillsProgress(top, sectionHeight, viewportHeight, still, field.height, revealLead);
      heroElement?.style.setProperty('--hero-exit', still ? 0 : progress.entrance);
      setScene(previous => previous.still === still && previous.title === progress.title &&
        previous.handoff === progress.handoff && previous.travel === progress.travel &&
        previous.bloom === progress.bloom
          ? previous : { ...progress, still });
    };

    const requestUpdate = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    const measure = () => {
      const field = graph.current.getBoundingClientRect();
      const box = plot.current.getBoundingClientRect();
      const style = getComputedStyle(plot.current);
      const constellation = style.getPropertyValue('--skill-constellation').trim() === '1';
      const nodes = new Map(Array.from(plot.current.querySelectorAll('button'), (button, index) => {
        const [icon, label] = Array.from(button.children, child => child.getBoundingClientRect());
        const left = Math.min(icon.left, label.left);
        const right = Math.max(icon.right, label.right);
        const top = Math.min(icon.top, label.top);
        const bottom = Math.max(icon.bottom, label.bottom);
        return [skillLabels[index], { left: left - box.left, right: right - box.left, top: top - box.top, bottom: bottom - box.top }];
      }));
      firstRowOffset = box.top - field.top + Math.min(...Array.from(nodes.values(), node => (node.top + node.bottom) / 2));
      setLayout({
        constellation,
        nodes,
        plotWidth: box.width,
        plotHeight: box.height,
        width: stage.current.clientWidth,
        height: stage.current.clientHeight,
      });
      requestUpdate();
    };

    const observer = new ResizeObserver(measure);
    observer.observe(stage.current);
    observer.observe(graph.current);
    observer.observe(plot.current);
    measure();
    window.addEventListener('scroll', requestUpdate, { passive: true });
    window.addEventListener('resize', requestUpdate);
    motion.addEventListener('change', requestUpdate);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener('scroll', requestUpdate);
      window.removeEventListener('resize', requestUpdate);
      motion.removeEventListener('change', requestUpdate);
      heroElement?.style.removeProperty('--hero-exit');
    };
  }, [hero]);

  return (
    <section
      ref={section}
      className="skills-graph"
      aria-labelledby="skills-title"
      data-settled={scene.bloom === 1 && !scene.still}
      data-still={scene.still}
      style={{
        '--title-progress': scene.title,
        '--title-handoff': scene.handoff,
        '--tunnel-opacity': scene.tunnel ** 1.5,
        '--graph-bloom': showGraph ? 1 : scene.bloom,
        '--exit-light': showScene ? 4 * scene.release * (1 - scene.release) : 0,
      }}
    >
      <div ref={stage} className="skills-graph-stage" aria-hidden="true">
        {showScene && scene.tunnel > 0 && (
          <LightTunnel
            {...tunnelSettings}
            className="skills-graph-tunnel"
            progress={scene.travel}
            lightMode
            cableColor="#607e9b"
            pulseColor="#16786b"
            pulseDensity={0.46}
            pulseLength={0.31}
            thickness={0.18}
            fadeNear={0.23}
            fadeFar={1.7}
            glow={0.52}
            bend={0}
            sway={0}
            dpr={1}
            intro={false}
            mouseInteraction={false}
            clickSurge={false}
          >
            <svg className="skills-graph-tunnel-fallback" viewBox="0 0 100 100" preserveAspectRatio="none">
              {fallbackStrands.map(path => <path key={path} d={path} />)}
            </svg>
          </LightTunnel>
        )}
        {showScene && (scene.tunnel > 0 || scene.handoff === 0) && (
          <div className="skills-graph-title">
            <span className="skills-graph-title-text">{title}</span>
            <div className="skills-graph-particles" data-interactive={titleInteractive}>
              <Particles aroundTitle />
              <ParticleText
                text={title}
                intro="flow"
                progress={scene.title}
                tunnelProgress={scene.handoff}
                tunnelTravel={scene.travel}
                tunnel={{ fibers, frame: stage }}
                particleSize={2.5}
                density={4}
                highlightColor="#237e77"
                fontSize="inherit"
                burstStrength={0.75}
                clickBurst={titleInteractive}
                pointerRepel={titleInteractive ? 55 : 0}
                repelRadius={145}
                idleDrift={scene.handoff === 0 ? 3.2 : 0}
                glow={false}
              />
            </div>
          </div>
        )}
      </div>

      <div
        ref={graph}
        className="skills-graph-field"
        data-interactive={graphInteractive}
        onFocus={event => {
          if (event.target.matches(':focus-visible')) setGraphFocused(true);
        }}
        onBlur={event => {
          if (!event.currentTarget.contains(event.relatedTarget)) setGraphFocused(false);
        }}
      >
        <div className="skills-explorer">
          <h2 className="skills-explorer-heading" id="skills-title">Skills &amp; tools</h2>
          <div className="skills-explorer-plot" ref={plot}>
            <svg className="skills-explorer-wires" viewBox={`0 0 ${layout?.plotWidth ?? 1} ${layout?.plotHeight ?? 1}`} aria-hidden="true">
              {activeWires.map(({ id, path, start, end }) => (
                <g key={id} data-skill-link={id}>
                  <path className="skills-explorer-wire" d={path} />
                  <circle className="skills-explorer-dock" cx={start.x} cy={start.y} r="3" />
                  <circle className="skills-explorer-dock" cx={end.x} cy={end.y} r="3" />
                </g>
              ))}
            </svg>
            {skillLabels.map((label, index) => {
              const [x, y] = skillOffsets[index % skillOffsets.length];
              const [left, top] = skillAnchors[label] ?? [50, 50];
              const logo = skillLogos[label];
              const [glyph, color] = skillGlyphs[label] ?? [fallbackSkillGlyph, '#405b82'];
              return (
                <button
                  className="skills-explorer-node"
                  key={label}
                  type="button"
                  aria-pressed={selected === label}
                  data-featured={selected === null && label === featuredSkill}
                  data-related={connected.includes(label)}
                  style={{
                    '--skill-x': x, '--skill-y': y, '--skill-left': `${left}%`, '--skill-top': `${top}%`,
                    color,
                  }}
                  onClick={() => setSelected(current => current === label ? null : label)}
                >
                  <span className="skills-explorer-icon" aria-hidden="true">
                    {logo ? <img src={`${import.meta.env.BASE_URL}static/icons/skills/${logo}-original.svg`} alt="" width="32" height="32" />
                      : <FontAwesomeIcon icon={glyph} />}
                  </span>
                  <span>{label}</span>
                </button>
              );
            })}
          </div>
          <p className="sr-only" aria-live="polite" aria-atomic="true">
            {`${activeSkill} connects to ${connected.join(', ')}.`}
          </p>
        </div>
      </div>
    </section>
  );
}
