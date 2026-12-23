export function BestSellingSkeleton() {
  return (
    <div aria-hidden="true" className="mx-auto max-w-[1170px] animate-pulse px-4 py-10 sm:px-6 xl:px-0">
      <div className="h-10 w-64 rounded bg-[#F5F5F5]" />
      <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 lg:grid-cols-4 lg:gap-x-[30px]">
        {Array.from({ length: 4 }, (_, index) => (
          <div key={index}>
            <div className="aspect-[27/25] rounded bg-[#F5F5F5]" />
            <div className="mt-4 h-5 w-3/4 rounded bg-[#F5F5F5]" />
            <div className="mt-2 h-5 w-1/3 rounded bg-[#F5F5F5]" />
          </div>
        ))}
      </div>
    </div>
  );
}
