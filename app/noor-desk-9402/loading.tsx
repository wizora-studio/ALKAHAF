export default function AdminLoading() {
  return (
    <div className="space-y-6 animate-pulse" aria-busy="true" aria-label="Loading admin view">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="space-y-2">
          <div className="h-3 w-28 rounded bg-[#EAE3D6]" />
          <div className="h-8 w-56 rounded-lg bg-[#EAE3D6]" />
          <div className="h-4 w-72 max-w-full rounded bg-[#F0E9DC]" />
        </div>
        <div className="h-10 w-36 rounded-xl bg-[#EAE3D6]" />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {[0, 1, 2].map((idx) => (
          <div
            key={idx}
            className="h-24 rounded-2xl bg-white border border-[#EAE3D6] p-5 flex items-center justify-between"
          >
            <div className="space-y-2.5">
              <div className="h-3 w-24 rounded bg-[#EAE3D6]" />
              <div className="h-7 w-14 rounded bg-[#F0E9DC]" />
            </div>
            <div className="w-11 h-11 rounded-xl bg-[#FAF7F2] border border-[#EAE3D6]" />
          </div>
        ))}
      </div>

      <div className="rounded-2xl bg-white border border-[#EAE3D6] overflow-hidden">
        <div className="px-5 py-4 border-b border-[#EAE3D6] bg-[#FAF7F2]">
          <div className="h-4 w-40 rounded bg-[#EAE3D6]" />
        </div>
        <div className="divide-y divide-[#F0E9DC]">
          {[0, 1, 2, 3, 4].map((row) => (
            <div key={row} className="px-5 py-4 flex items-center justify-between gap-4">
              <div className="space-y-2 flex-1">
                <div className="h-4 w-44 rounded bg-[#EAE3D6]" />
                <div className="h-3 w-64 max-w-full rounded bg-[#F0E9DC]" />
              </div>
              <div className="h-7 w-20 rounded-lg bg-[#FAF7F2]" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
