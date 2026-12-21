export default function StatusBadge({ status }) {
  const cls = status.toLowerCase().replace(' ', '-');
  return <span className={`badge badge-${cls}`}>{status}</span>;
}