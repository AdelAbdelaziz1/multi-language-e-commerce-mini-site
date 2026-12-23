export function FlashSalesSkeleton() {
  return (
    <div aria-hidden="true" className="mx-auto max-w-[1170px] animate-pulse px-4 py-10 sm:px-6 xl:px-0">
      <div className="h-10 w-40 rounded bg-[#F5F5F5]" />
      <div className="mt-10 flex gap-[30px] overflow-hidden">
        {Array.from({ length: 4 }, (_, index) => (
          <div key={index} className="w-[270px] shrink-0">
            <div className="h-[250px] rounded bg-[#F5F5F5]" />
            <div className="mt-4 h-5 w-44 rounded bg-[#F5F5F5]" />
            <div className="mt-2 h-5 w-24 rounded bg-[#F5F5F5]" />
          </div>
        ))}
      </div>
    </div>
  );
}
