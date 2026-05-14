export default function Table({ headers, children }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead className="bg-gray-50 border-b border-gray-100">
          <tr>
            {headers.map(h => (
              <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide whitespace-nowrap">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  )
}

export function EmptyRow({ cols, message = 'No data found' }) {
  return (
    <tr>
      <td colSpan={cols} className="text-center py-12 text-gray-400 text-sm">{message}</td>
    </tr>
  )
}

export function TR({ children }) {
  return <tr className="border-b border-gray-100 hover:bg-gray-50">{children}</tr>
}

export function TD({ children, mono = false }) {
  return <td className={`px-4 py-3 text-gray-700 ${mono ? 'font-mono text-xs text-gray-400' : ''}`}>{children}</td>
}
