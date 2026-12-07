export default function TableLoader({ columns, updating }: { columns: number; updating: boolean }) {
  return (
    <tr>
      <td colSpan={columns} className="p-0">
        <div className="relative isolate grid min-h-44 place-items-center overflow-hidden bg-white">
          <div aria-hidden="true" className="absolute inset-0 grid grid-rows-3 divide-y divide-gray-100">
            {[0, 1, 2].map((row) => (
              <div key={row} className="flex items-center justify-between gap-5 px-4 motion-safe:animate-pulse">
                {Array.from({ length: columns }, (_, column) => (
                  <span key={column} className={column === 0 ? "h-3 w-28 rounded-full bg-gray-100" : "h-3 w-16 rounded-full bg-gray-100"} />
                ))}
              </div>
            ))}
          </div>
          <div role="status" className="relative flex items-center gap-2.5 rounded-full border border-emerald-100 bg-white px-4 py-2.5 text-sm font-medium text-emerald-800 shadow-sm">
            <span aria-hidden="true" className="size-4 rounded-full border-2 border-emerald-100 border-t-emerald-600 motion-safe:animate-spin" />
            {updating ? "Yangilanmoqda…" : "Yuklanmoqda…"}
          </div>
        </div>
      </td>
    </tr>
  );
}
