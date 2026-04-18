import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import { postJson } from '@/lib/api';
import { Head, Link, router } from '@inertiajs/react';
import { useMemo, useState } from 'react';

export default function ChatIndex({ connections, initial }) {
    const initialConnectionId =
        initial?.connectionId != null
            ? String(initial.connectionId)
            : String(connections?.[0]?.id || '');

    const [connectionId, setConnectionId] = useState(initialConnectionId);
    const [prompt, setPrompt] = useState(initial?.prompt || '');
    const [sql, setSql] = useState(initial?.sql || '');
    const [explanation, setExplanation] = useState('');
    const [classification, setClassification] = useState(null);
    const [reasons, setReasons] = useState([]);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState(null);

    const selected = useMemo(
        () => connections.find((c) => String(c.id) === String(connectionId)),
        [connections, connectionId],
    );

    async function onGenerate() {
        setBusy(true);
        setError(null);
        setReasons([]);
        setClassification(null);

        try {
            const res = await postJson(route('api.ai.generate-sql'), {
                connectionId,
                prompt,
            });

            setSql(res.sql || '');
            setExplanation(res.explanation || '');
            setClassification(res?.safety?.classification || null);
            setReasons(res?.safety?.reasons || []);
        } catch (e) {
            setError(e?.message || 'Failed to generate SQL');
        } finally {
            setBusy(false);
        }
    }

    async function onExecute() {
        setBusy(true);
        setError(null);

        try {
            const res = await postJson(route('api.query.execute'), {
                connectionId,
                prompt,
                sql,
                approved: true,
            });

            router.visit(route('explore.show', res.queryRunId));
        } catch (e) {
            setError(e?.message || 'Failed to execute');
            const data = e?.data;
            if (data?.reasons) {
                setReasons(data.reasons);
                setClassification('blocked');
            }
        } finally {
            setBusy(false);
        }
    }

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between">
                    <h2 className="text-xl font-semibold leading-tight text-gray-800">
                        Chat
                    </h2>
                    <div className="flex items-center gap-3">
                        <Link
                            href={route('connections.index')}
                            className="text-sm font-medium text-gray-600 hover:text-gray-900"
                        >
                            Connections
                        </Link>
                        <Link
                            href={route('history.index')}
                            className="text-sm font-medium text-gray-600 hover:text-gray-900"
                        >
                            History
                        </Link>
                    </div>
                </div>
            }
        >
            <Head title="Chat" />

            <div className="py-8">
                <div className="mx-auto max-w-7xl sm:px-6 lg:px-8">
                    {connections.length === 0 ? (
                        <div className="overflow-hidden bg-white p-6 shadow-sm sm:rounded-lg">
                            <div className="text-sm text-gray-700">
                                Add a connection first.
                            </div>
                            <div className="mt-4">
                                <Link href={route('connections.create')}>
                                    <PrimaryButton>
                                        Add connection
                                    </PrimaryButton>
                                </Link>
                            </div>
                        </div>
                    ) : (
                        <div className="grid gap-6 lg:grid-cols-3">
                            <div className="overflow-hidden bg-white shadow-sm sm:rounded-lg lg:col-span-2">
                                <div className="p-6">
                                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                        <div>
                                            <InputLabel
                                                htmlFor="connection"
                                                value="Connection"
                                            />
                                            <select
                                                id="connection"
                                                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                                                value={connectionId}
                                                onChange={(e) =>
                                                    setConnectionId(
                                                        e.target.value,
                                                    )
                                                }
                                            >
                                                {connections.map((c) => (
                                                    <option
                                                        value={c.id}
                                                        key={c.id}
                                                    >
                                                        {c.name}
                                                    </option>
                                                ))}
                                            </select>
                                        </div>
                                        <div className="flex items-end">
                                            {!selected?.has_schema && (
                                                <div className="text-sm text-amber-700">
                                                    This connection has no
                                                    schema snapshot. Go to
                                                    Connections and click Test.
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    <div className="mt-5">
                                        <InputLabel
                                            htmlFor="prompt"
                                            value="Ask a question"
                                        />
                                        <textarea
                                            id="prompt"
                                            className="mt-1 block h-28 w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                                            value={prompt}
                                            onChange={(e) =>
                                                setPrompt(e.target.value)
                                            }
                                            placeholder="e.g. Show total revenue by month for the last 6 months"
                                        />
                                        <InputError
                                            message={
                                                prompt.length > 5000
                                                    ? 'Prompt too long'
                                                    : null
                                            }
                                            className="mt-2"
                                        />
                                    </div>

                                    <div className="mt-4 flex flex-wrap items-center gap-3">
                                        <PrimaryButton
                                            onClick={onGenerate}
                                            disabled={
                                                busy ||
                                                !prompt ||
                                                !selected?.has_schema
                                            }
                                        >
                                            Generate SQL
                                        </PrimaryButton>
                                        <SecondaryButton
                                            onClick={onExecute}
                                            disabled={
                                                busy ||
                                                !sql ||
                                                classification === 'blocked'
                                            }
                                        >
                                            Run query
                                        </SecondaryButton>
                                    </div>

                                    {error && (
                                        <div className="mt-4 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                                            {error}
                                        </div>
                                    )}

                                    {classification && (
                                        <div className="mt-4 rounded-md border bg-gray-50 px-4 py-3 text-sm text-gray-700">
                                            <div className="flex items-center justify-between">
                                                <div className="font-medium text-gray-900">
                                                    Safety:{' '}
                                                    {classification === 'safe'
                                                        ? 'Safe'
                                                        : 'Blocked'}
                                                </div>
                                            </div>
                                            {reasons.length > 0 && (
                                                <ul className="mt-2 list-disc space-y-1 ps-5">
                                                    {reasons.map((r, i) => (
                                                        <li key={i}>{r}</li>
                                                    ))}
                                                </ul>
                                            )}
                                        </div>
                                    )}

                                    <div className="mt-5">
                                        <InputLabel
                                            htmlFor="sql"
                                            value="SQL"
                                        />
                                        <textarea
                                            id="sql"
                                            className="mt-1 block h-40 w-full rounded-md border-gray-300 font-mono text-xs shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                                            value={sql}
                                            onChange={(e) =>
                                                setSql(e.target.value)
                                            }
                                            placeholder="Generated SQL will appear here"
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="overflow-hidden bg-white shadow-sm sm:rounded-lg">
                                <div className="p-6">
                                    <div className="text-sm font-medium text-gray-900">
                                        Explanation
                                    </div>
                                    <div className="mt-2 whitespace-pre-wrap text-sm text-gray-700">
                                        {explanation ||
                                            'Generate SQL to see an explanation.'}
                                    </div>

                                    <div className="mt-6 rounded-md border bg-gray-50 px-4 py-3">
                                        <div className="text-sm font-medium text-gray-900">
                                            Tips
                                        </div>
                                        <div className="mt-2 text-sm text-gray-700">
                                            Ask for time ranges, groupings, and
                                            filters. Example: “Top 10 customers
                                            by total spend in 2025”.
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
