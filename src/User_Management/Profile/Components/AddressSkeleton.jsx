export default function AddressSkeleton() {
  return (
    <div className="animate-pulse p-6 rounded-2xl bg-[var(--color-surface)] space-y-3">
      <div className="h-4 bg-gray-300 rounded w-1/3" />
      <div className="h-3 bg-gray-300 rounded w-2/3" />
      <div className="h-3 bg-gray-300 rounded w-1/2" />
    </div>
  );
}
