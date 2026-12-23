export function ProductGridSkeleton({ count = 12 }: { count?: number }) {
  return (
    <ul
      aria-hidden
      className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 lg:grid-cols-4 lg:gap-x-[30px] lg:gap-y-[60px]"
    >
      {Array.from({ length: count }).map((_, index) => (
        <li key={index} className="min-w-0">
          <div className="aspect-[27/25] animate-pulse rounded bg-[#F5F5F5]" />
          <div className="mt-4 h-4 w-4/5 animate-pulse rounded bg-black/10" />
          <div className="mt-2 h-4 w-2/5 animate-pulse rounded bg-black/10" />
        </li>
      ))}
    </ul>
  );
}
