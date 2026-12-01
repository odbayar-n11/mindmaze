/** Section heading of Parts 02 and 03 (the "Part. 0N" label beside it was removed). */
export function PartLabel({ title }: { title: string }) {
  return (
    <div className="part-label">
      <h2 className="part-title">{title}</h2>
    </div>
  );
}
