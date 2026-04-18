import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import { Head, Link } from '@inertiajs/react';
import {
    ArcElement,
    BarElement,
    CategoryScale,
    Chart as ChartJS,
    Legend,
    LinearScale,
    LineElement,
    PointElement,
    Tooltip,
} from 'chart.js';
import { Bar, Line, Pie } from 'react-chartjs-2';
import { useMemo, useState } from 'react';

ChartJS.register(
    CategoryScale,
    LinearScale,
    BarElement,
    LineElement,
    PointElement,
    ArcElement,
    Tooltip,
    Legend,
);

export default function Show({ queryRun }) {
    const columns = useMemo(
        () => (queryRun?.columns || []).map((c) => c.name),
        [queryRun],
    );
    const rows = queryRun?.rows || [];

    const [chartType, setChartType] = useState('bar');
    const [xKey, setXKey] = useState(columns[0] || '');
    const [yKey, setYKey] = useState(columns[1] || columns[0] || '');

    const chartData = useMemo(() => {
        if (!xKey || !yKey || rows.length === 0) return null;

        const labels = rows.map((r) => String(r?.[xKey] ?? ''));
        const values = rows.map((r) => {
            const v = r?.[yKey];
            const n = typeof v === 'number' ? v : Number(v);
            return Number.isFinite(n) ? n : 0;
        });

        return {
            labels,
            datasets: [
                {
                    label: yKey,
                    data: values,
                    backgroundColor:
                        chartType === 'pie'
                            ? labels.map(
                                  (_, i) =>
                                      `hsl(${(i * 47) % 360} 70% 55%)`,
                              )
                            : 'rgba(79, 70, 229, 0.7)',
                    borderColor:
                        chartType === 'pie'
                            ? 'rgba(255,255,255,0.9)'
                            : 'rgba(79, 70, 229, 1)',
                    borderWidth: 1,
                },
            ],
        };
    }, [rows, xKey, yKey, chartType]);

    return (
        <AuthenticatedLayout
            header={
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <h2 className="text-xl font-semibold leading-tight text-gray-800">
                        Explore
                    </h2>
                    <div className="flex flex-wrap items-center gap-2">
                        <Link
                            href={route('chat.index', {
                                connectionId: queryRun.db_connection_id,
                                prompt: queryRun.prompt || '',
                                sql: queryRun.sql,
                            })}
                        >
                            <SecondaryButton>Edit question</SecondaryButton>
                        </Link>
                        <Link href={route('chat.index')}>
                            <SecondaryButton>New question</SecondaryButton>
                        </Link>
                        <a href={route('exports.csv', queryRun.id)}>
                            <SecondaryButton>Export CSV</SecondaryButton>
                        </a>
                        <a href={route('exports.pdf', queryRun.id)}>
                            <PrimaryButton>Export PDF</PrimaryButton>
                        </a>
                    </div>
                </div>
            }
        >
            <Head title="Explore" />

            <div className="py-8">
                <div className="mx-auto max-w-7xl space-y-6 sm:px-6 lg:px-8">
                    <div className="overflow-hidden bg-white shadow-sm sm:rounded-lg">
                        <div className="p-6">
                            <div className="text-sm font-medium text-gray-900">
                                Question
                            </div>
                            <div className="mt-2 whitespace-pre-wrap rounded-md bg-gray-50 p-3 text-sm text-gray-800">
                                {queryRun.prompt
                                    ? queryRun.prompt
                                    : 'No saved question for this run.'}
                            </div>
                        </div>
                    </div>
                    <div className="overflow-hidden bg-white shadow-sm sm:rounded-lg">
                        <div className="p-6">
                            <div className="text-sm font-medium text-gray-900">
                                SQL
                            </div>
                            <pre className="mt-2 overflow-x-auto rounded-md bg-gray-50 p-3 text-xs text-gray-800">
                                {queryRun.sql}
                            </pre>
                            <div className="mt-3 flex flex-wrap gap-3 text-sm text-gray-600">
                                <div>
                                    Rows: {queryRun.row_count ?? rows.length}
                                </div>
                                <div>Time: {queryRun.duration_ms ?? '—'} ms</div>
                                {queryRun.truncated && (
                                    <div className="text-amber-700">
                                        Truncated by limit
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    <div className="grid gap-6 lg:grid-cols-3">
                        <div className="overflow-hidden bg-white shadow-sm sm:rounded-lg lg:col-span-2">
                            <div className="p-6">
                                <div className="text-sm font-medium text-gray-900">
                                    Results
                                </div>
                                {rows.length === 0 ? (
                                    <div className="mt-3 text-sm text-gray-600">
                                        No rows returned.
                                    </div>
                                ) : (
                                    <div className="mt-3 overflow-x-auto">
                                        <table className="min-w-full text-left text-sm">
                                            <thead className="border-b text-xs uppercase tracking-wide text-gray-500">
                                                <tr>
                                                    {columns.map((c) => (
                                                        <th
                                                            key={c}
                                                            className="py-2 pe-4"
                                                        >
                                                            {c}
                                                        </th>
                                                    ))}
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y">
                                                {rows.map((r, idx) => (
                                                    <tr key={idx}>
                                                        {columns.map((c) => (
                                                            <td
                                                                key={c}
                                                                className="py-2 pe-4 text-gray-700"
                                                            >
                                                                {String(
                                                                    r?.[c] ?? '',
                                                                )}
                                                            </td>
                                                        ))}
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                )}
                            </div>
                        </div>

                        <div className="overflow-hidden bg-white shadow-sm sm:rounded-lg">
                            <div className="p-6">
                                <div className="text-sm font-medium text-gray-900">
                                    Chart
                                </div>

                                <div className="mt-4 grid grid-cols-1 gap-3">
                                    <label className="text-sm">
                                        <div className="text-xs font-medium text-gray-500">
                                            Type
                                        </div>
                                        <select
                                            className="mt-1 block w-full rounded-md border-gray-300 text-sm shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                                            value={chartType}
                                            onChange={(e) =>
                                                setChartType(e.target.value)
                                            }
                                        >
                                            <option value="bar">Bar</option>
                                            <option value="line">Line</option>
                                            <option value="pie">Pie</option>
                                        </select>
                                    </label>

                                    <label className="text-sm">
                                        <div className="text-xs font-medium text-gray-500">
                                            X
                                        </div>
                                        <select
                                            className="mt-1 block w-full rounded-md border-gray-300 text-sm shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                                            value={xKey}
                                            onChange={(e) =>
                                                setXKey(e.target.value)
                                            }
                                        >
                                            {columns.map((c) => (
                                                <option value={c} key={c}>
                                                    {c}
                                                </option>
                                            ))}
                                        </select>
                                    </label>

                                    <label className="text-sm">
                                        <div className="text-xs font-medium text-gray-500">
                                            Y
                                        </div>
                                        <select
                                            className="mt-1 block w-full rounded-md border-gray-300 text-sm shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                                            value={yKey}
                                            onChange={(e) =>
                                                setYKey(e.target.value)
                                            }
                                        >
                                            {columns.map((c) => (
                                                <option value={c} key={c}>
                                                    {c}
                                                </option>
                                            ))}
                                        </select>
                                    </label>
                                </div>

                                <div className="mt-4">
                                    {!chartData ? (
                                        <div className="text-sm text-gray-600">
                                            Select columns to preview a chart.
                                        </div>
                                    ) : (
                                        <div className="rounded-md border bg-gray-50 p-3">
                                            {chartType === 'bar' && (
                                                <Bar data={chartData} />
                                            )}
                                            {chartType === 'line' && (
                                                <Line data={chartData} />
                                            )}
                                            {chartType === 'pie' && (
                                                <Pie data={chartData} />
                                            )}
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
