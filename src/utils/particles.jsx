const heroPairs = [[7, 18], [28, 78], [49, 13], [69, 81], [91, 23], [11, 64], [88, 64]];
const titlePairs = [[17, 28], [72, 23], [89, 36], [31, 74], [77, 71]];

export default function Particles({ aroundTitle = false }) {
  const pairs = aroundTitle ? titlePairs : heroPairs;
  return (
    <div className="particle-container" aria-hidden="true">
      {pairs.map(([x, y], index) => (
        <span
          key={x}
          className="particle-pair"
          style={{ left: `${x}%`, top: `${y}%`, animationDelay: `${index * -1.7}s` }}
        />
      ))}
    </div>
  );
}
