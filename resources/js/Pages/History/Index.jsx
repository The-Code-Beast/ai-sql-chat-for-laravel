import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link } from '@inertiajs/react';

export default function HistoryIndex({ queryRuns }) {
    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between">
                    <h2 className="text-xl font-semibold leading-tight text-gray-800">
                        History
                    </h2>
                    <Link
                        href={route('chat.index')}
                        className="text-sm font-medium text-gray-600 hover:text-gray-900"
                    >
                        New question
                    </Link>
                </div>
            }
        >
            <Head title="History" />

            <div className="py-8">
                <div className="mx-auto max-w-7xl sm:px-6 lg:px-8">
                    <div className="overflow-hidden bg-white shadow-sm sm:rounded-lg">
                        <div className="p-6">
                            {queryRuns.length === 0 ? (
                                <div className="text-sm text-gray-600">
                                    No queries yet.
                                </div>
                            ) : (
                                <div className="overflow-x-auto">
                                    <table className="min-w-full text-left text-sm">
                                        <thead className="border-b text-xs uppercase tracking-wide text-gray-500">
                                            <tr>
                                                <th className="py-2 pe-4">
                                                    Created
                                                </th>
                                                <th className="py-2 pe-4">
                                                    Status
                                                </th>
                                                <th className="py-2 pe-4">
                                                    Rows
                                                </th>
                                                <th className="py-2 pe-4">
                                                    Time
                                                </th>
                                                <th className="py-2">SQL</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y">
                                            {queryRuns.map((r) => (
                                                <tr key={r.id}>
                                                    <td className="py-3 pe-4 text-gray-700">
                                                        {r.created_at
                                                            ? new Date(
                                                                  r.created_at,
                                                              ).toLocaleString()
                                                            : '—'}
                                                    </td>
                                                    <td className="py-3 pe-4 text-gray-700">
                                                        {r.status}
                                                    </td>
                                                    <td className="py-3 pe-4 text-gray-700">
                                                        {r.row_count ?? '—'}
                                                    </td>
                                                    <td className="py-3 pe-4 text-gray-700">
                                                        {r.duration_ms
                                                            ? `${r.duration_ms} ms`
                                                            : '—'}
                                                    </td>
                                                    <td className="py-3 text-gray-900">
                                                        <Link
                                                            href={route(
                                                                'explore.show',
                                                                r.id,
                                                            )}
                                                            className="font-medium text-indigo-600 hover:text-indigo-800"
                                                        >
                                                            View
                                                        </Link>
                                                        <div className="mt-1 max-w-3xl truncate text-xs text-gray-600">
                                                            {r.sql}
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
