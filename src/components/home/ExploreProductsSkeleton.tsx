export function ExploreProductsSkeleton() {
  return (
    <section aria-hidden className="mx-auto w-full max-w-[1170px] px-4 py-12 sm:px-6 xl:px-0">
      <div className="flex items-center gap-4">
        <span className="h-10 w-5 rounded bg-[#DB4444]/40" />
        <span className="h-4 w-24 rounded bg-black/10" />
      </div>

      <div className="mt-6 flex items-end justify-between gap-4">
        <span className="h-9 w-56 rounded bg-black/10 sm:h-10" />
        <span className="h-10 w-24 rounded-full bg-black/10" />
      </div>

      <ul className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 lg:grid-cols-4 lg:gap-x-[30px] lg:gap-y-[60px]">
        {Array.from({ length: 12 }).map((_, index) => (
          <li key={index} className="min-w-0">
            <div className="aspect-[27/25] animate-pulse rounded bg-[#F5F5F5]" />
            <div className="mt-4 h-4 w-4/5 animate-pulse rounded bg-black/10" />
            <div className="mt-2 h-4 w-2/5 animate-pulse rounded bg-black/10" />
          </li>
        ))}
      </ul>
    </section>
  );
}
