import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import { Head, Link } from '@inertiajs/react';

export default function Dashboard({ stats }) {
    const connectionsCount = stats?.connectionsCount ?? 0;
    const last = stats?.lastQueryRun;

    return (
        <AuthenticatedLayout
            header={
                <h2 className="text-xl font-semibold leading-tight text-gray-800">
                    AI SQL
                </h2>
            }
        >
            <Head title="Dashboard" />

            <div className="py-12">
                <div className="mx-auto max-w-7xl sm:px-6 lg:px-8">
                    <div className="grid gap-6 lg:grid-cols-3">
                        <div className="overflow-hidden bg-white shadow-sm sm:rounded-lg lg:col-span-2">
                            <div className="p-6">
                                <div className="text-sm text-gray-700">
                                    Ask questions in plain English, review the
                                    SQL, run safely, then chart and export.
                                </div>

                                <div className="mt-5 flex flex-wrap gap-3">
                                    <Link href={route('chat.index')}>
                                        <PrimaryButton>
                                            Ask a question
                                        </PrimaryButton>
                                    </Link>
                                    <Link href={route('connections.index')}>
                                        <SecondaryButton>
                                            Connections
                                        </SecondaryButton>
                                    </Link>
                                    <Link href={route('history.index')}>
                                        <SecondaryButton>
                                            History
                                        </SecondaryButton>
                                    </Link>
                                </div>

                                <div className="mt-8 grid gap-4 sm:grid-cols-2">
                                    <div className="rounded-xl border border-gray-200 bg-gray-50 p-4">
                                        <div className="text-xs font-medium uppercase tracking-wide text-gray-500">
                                            Connections
                                        </div>
                                        <div className="mt-2 text-2xl font-semibold text-gray-900">
                                            {connectionsCount}
                                        </div>
                                        <div className="mt-1 text-sm text-gray-600">
                                            Saved database connections
                                        </div>
                                    </div>
                                    <div className="rounded-xl border border-gray-200 bg-gray-50 p-4">
                                        <div className="text-xs font-medium uppercase tracking-wide text-gray-500">
                                            Read-only policy
                                        </div>
                                        <div className="mt-2 text-2xl font-semibold text-gray-900">
                                            SELECT
                                        </div>
                                        <div className="mt-1 text-sm text-gray-600">
                                            Blocked keywords + limits enforced
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="overflow-hidden bg-white shadow-sm sm:rounded-lg">
                            <div className="p-6">
                                <div className="text-sm font-semibold text-gray-900">
                                    Latest run
                                </div>
                                {last ? (
                                    <div className="mt-4 space-y-2 text-sm text-gray-700">
                                        <div className="flex items-center justify-between gap-3">
                                            <span className="text-gray-500">
                                                Status
                                            </span>
                                            <span className="font-medium text-gray-900">
                                                {last.status}
                                            </span>
                                        </div>
                                        <div className="flex items-center justify-between gap-3">
                                            <span className="text-gray-500">
                                                Rows
                                            </span>
                                            <span className="font-medium text-gray-900">
                                                {last.row_count ?? '—'}
                                            </span>
                                        </div>
                                        <div className="flex items-center justify-between gap-3">
                                            <span className="text-gray-500">
                                                Time
                                            </span>
                                            <span className="font-medium text-gray-900">
                                                {last.duration_ms
                                                    ? `${last.duration_ms} ms`
                                                    : '—'}
                                            </span>
                                        </div>

                                        <div className="pt-3">
                                            <Link
                                                href={route(
                                                    'explore.show',
                                                    last.id,
                                                )}
                                            >
                                                <PrimaryButton>
                                                    Open results
                                                </PrimaryButton>
                                            </Link>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="mt-3 text-sm text-gray-600">
                                        No queries yet. Start in Chat.
                                    </div>
                                )}

                                <div className="mt-6 rounded-xl border border-gray-200 bg-gray-50 p-4 text-sm text-gray-700">
                                    <div className="font-medium text-gray-900">
                                        Quick start
                                    </div>
                                    <ol className="mt-2 list-decimal space-y-1 ps-5 text-gray-700">
                                        <li>Add a connection</li>
                                        <li>Test to capture schema</li>
                                        <li>Generate SQL, approve, run</li>
                                    </ol>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
