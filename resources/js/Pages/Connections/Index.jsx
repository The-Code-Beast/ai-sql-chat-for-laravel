import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import PrimaryButton from '@/Components/PrimaryButton';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { useState } from 'react';
import { postJson } from '@/lib/api';

export default function Index({ connections }) {
    const flashSuccess = usePage().props?.flash?.success;
    const [testingId, setTestingId] = useState(null);
    const [error, setError] = useState(null);

    async function onTest(id) {
        setTestingId(id);
        setError(null);

        try {
            await postJson(route('connections.test', id), {});
            router.reload({ preserveScroll: true });
        } catch (e) {
            setError(e?.message || 'Test failed');
        } finally {
            setTestingId(null);
        }
    }

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between">
                    <h2 className="text-xl font-semibold leading-tight text-gray-800">
                        Connections
                    </h2>
                    <Link href={route('connections.create')}>
                        <PrimaryButton>Add connection</PrimaryButton>
                    </Link>
                </div>
            }
        >
            <Head title="Connections" />

            <div className="py-8">
                <div className="mx-auto max-w-7xl sm:px-6 lg:px-8">
                    {flashSuccess && (
                        <div className="mb-4 rounded-md border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
                            {flashSuccess}
                        </div>
                    )}
                    {error && (
                        <div className="mb-4 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                            {error}
                        </div>
                    )}

                    <div className="overflow-hidden bg-white shadow-sm sm:rounded-lg">
                        <div className="p-6">
                            {connections.length === 0 ? (
                                <div className="text-sm text-gray-600">
                                    Add a connection to start chatting with your
                                    database.
                                </div>
                            ) : (
                                <div className="overflow-x-auto">
                                    <table className="min-w-full text-left text-sm">
                                        <thead className="border-b text-xs uppercase tracking-wide text-gray-500">
                                            <tr>
                                                <th className="py-2 pe-4">
                                                    Name
                                                </th>
                                                <th className="py-2 pe-4">
                                                    Host
                                                </th>
                                                <th className="py-2 pe-4">
                                                    Database
                                                </th>
                                                <th className="py-2 pe-4">
                                                    Schema
                                                </th>
                                                <th className="py-2 text-right">
                                                    Actions
                                                </th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y">
                                            {connections.map((c) => (
                                                <tr key={c.id}>
                                                    <td className="py-3 pe-4 font-medium text-gray-900">
                                                        {c.name}
                                                    </td>
                                                    <td className="py-3 pe-4 text-gray-700">
                                                        {c.host}:{c.port}
                                                    </td>
                                                    <td className="py-3 pe-4 text-gray-700">
                                                        {c.database}
                                                    </td>
                                                    <td className="py-3 pe-4 text-gray-700">
                                                        {c.has_schema ? (
                                                            <span className="rounded bg-emerald-50 px-2 py-1 text-xs text-emerald-700">
                                                                Ready
                                                            </span>
                                                        ) : (
                                                            <span className="rounded bg-amber-50 px-2 py-1 text-xs text-amber-700">
                                                                Missing
                                                            </span>
                                                        )}
                                                    </td>
                                                    <td className="py-3 text-right">
                                                        <div className="flex justify-end gap-2">
                                                            <button
                                                                type="button"
                                                                className="rounded-md px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-100"
                                                                onClick={() =>
                                                                    onTest(
                                                                        c.id,
                                                                    )
                                                                }
                                                                disabled={
                                                                    testingId ===
                                                                    c.id
                                                                }
                                                            >
                                                                {testingId ===
                                                                c.id
                                                                    ? 'Testing...'
                                                                    : 'Test'}
                                                            </button>
                                                            <Link
                                                                href={route(
                                                                    'connections.edit',
                                                                    c.id,
                                                                )}
                                                                className="rounded-md px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-100"
                                                            >
                                                                Edit
                                                            </Link>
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
