const ITEMS = ["Verified members only", "Multi-jurisdictional", "Investigator-run", "50 states · one reference", "No borders"];
export function Marquee() {
  const row = (
    <>
      {ITEMS.map((t, i) => (
        <span key={i}>
          <span>{t}</span>
          <span className="d">◆</span>
        </span>
      ))}
    </>
  );
  return (
    <div className="marquee">
      <div className="track animate-mq">
        {row}
        {row}
      </div>
    </div>
  );
}
