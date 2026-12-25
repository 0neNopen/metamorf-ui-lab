/** The three solid dots that stand for a theme in the dock, sheet, palette and top bar. */
export function SwatchDots({ colors }: { colors: readonly string[] }) {
  return (
    <span aria-hidden="true" className="flex flex-none gap-1.5">
      {colors.map((color) => (
        <span key={color} className="dot" style={{ background: color }} />
      ))}
    </span>
  );
}
