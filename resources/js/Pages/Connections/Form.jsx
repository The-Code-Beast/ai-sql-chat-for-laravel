import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import DangerButton from '@/Components/DangerButton';
import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import TextInput from '@/Components/TextInput';
import { postJson } from '@/lib/api';
import { Head, Link, useForm } from '@inertiajs/react';
import { useMemo, useState } from 'react';

export default function Form({ connection }) {
    const isEdit = Boolean(connection?.id);
    const [testing, setTesting] = useState(false);
    const [testError, setTestError] = useState(null);
    const [schema, setSchema] = useState(connection?.schema_snapshot || null);

    const { data, setData, post, put, processing, errors, reset, delete: destroy } =
        useForm({
            name: connection?.name || '',
            driver: 'mysql',
            host: connection?.host || '',
            port: connection?.port || 3306,
            database: connection?.database || '',
            username: connection?.username || '',
            password: '',
        });

    const schemaSummary = useMemo(() => {
        if (!schema || !Array.isArray(schema.tables)) return null;
        return `${schema.tables.length} tables`;
    }, [schema]);

    function submit(e) {
        e.preventDefault();
        setTestError(null);

        if (isEdit) {
            put(route('connections.update', connection.id), {
                preserveScroll: true,
            });
        } else {
            post(route('connections.store'));
        }
    }

    async function runTest() {
        if (!isEdit) return;
        setTesting(true);
        setTestError(null);

        try {
            const res = await postJson(route('connections.test', connection.id), {});
            setSchema(res.schema_snapshot);
        } catch (e) {
            setTestError(e?.message || 'Test failed');
        } finally {
            setTesting(false);
        }
    }

    function onDelete() {
        if (!isEdit) return;
        if (!confirm('Delete this connection?')) return;

        destroy(route('connections.destroy', connection.id));
    }

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between">
                    <h2 className="text-xl font-semibold leading-tight text-gray-800">
                        {isEdit ? 'Edit connection' : 'Add connection'}
                    </h2>
                    <Link
                        href={route('connections.index')}
                        className="text-sm font-medium text-gray-600 hover:text-gray-900"
                    >
                        Back
                    </Link>
                </div>
            }
        >
            <Head title={isEdit ? 'Edit connection' : 'Add connection'} />

            <div className="py-8">
                <div className="mx-auto max-w-3xl sm:px-6 lg:px-8">
                    <div className="overflow-hidden bg-white shadow-sm sm:rounded-lg">
                        <div className="p-6">
                            <form onSubmit={submit} className="space-y-5">
                                <div>
                                    <InputLabel htmlFor="name" value="Name" />
                                    <TextInput
                                        id="name"
                                        className="mt-1 block w-full"
                                        value={data.name}
                                        onChange={(e) =>
                                            setData('name', e.target.value)
                                        }
                                        required
                                    />
                                    <InputError
                                        message={errors.name}
                                        className="mt-2"
                                    />
                                </div>

                                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                    <div>
                                        <InputLabel
                                            htmlFor="host"
                                            value="Host"
                                        />
                                        <TextInput
                                            id="host"
                                            className="mt-1 block w-full"
                                            value={data.host}
                                            onChange={(e) =>
                                                setData('host', e.target.value)
                                            }
                                            required
                                        />
                                        <InputError
                                            message={errors.host}
                                            className="mt-2"
                                        />
                                    </div>
                                    <div>
                                        <InputLabel
                                            htmlFor="port"
                                            value="Port"
                                        />
                                        <TextInput
                                            id="port"
                                            type="number"
                                            className="mt-1 block w-full"
                                            value={data.port}
                                            onChange={(e) =>
                                                setData('port', e.target.value)
                                            }
                                            required
                                        />
                                        <InputError
                                            message={errors.port}
                                            className="mt-2"
                                        />
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                    <div>
                                        <InputLabel
                                            htmlFor="database"
                                            value="Database"
                                        />
                                        <TextInput
                                            id="database"
                                            className="mt-1 block w-full"
                                            value={data.database}
                                            onChange={(e) =>
                                                setData(
                                                    'database',
                                                    e.target.value,
                                                )
                                            }
                                            required
                                        />
                                        <InputError
                                            message={errors.database}
                                            className="mt-2"
                                        />
                                    </div>
                                    <div>
                                        <InputLabel
                                            htmlFor="username"
                                            value="Username"
                                        />
                                        <TextInput
                                            id="username"
                                            className="mt-1 block w-full"
                                            value={data.username}
                                            onChange={(e) =>
                                                setData(
                                                    'username',
                                                    e.target.value,
                                                )
                                            }
                                            required
                                        />
                                        <InputError
                                            message={errors.username}
                                            className="mt-2"
                                        />
                                    </div>
                                </div>

                                <div>
                                    <InputLabel
                                        htmlFor="password"
                                        value="Password"
                                    />
                                    <TextInput
                                        id="password"
                                        type="password"
                                        className="mt-1 block w-full"
                                        value={data.password}
                                        onChange={(e) =>
                                            setData('password', e.target.value)
                                        }
                                        autoComplete="new-password"
                                    />
                                    <InputError
                                        message={errors.password}
                                        className="mt-2"
                                    />
                                    {isEdit && (
                                        <div className="mt-2 text-xs text-gray-500">
                                            Leave blank to keep existing
                                            password.
                                        </div>
                                    )}
                                </div>

                                <div className="flex flex-wrap items-center gap-3">
                                    <PrimaryButton disabled={processing}>
                                        {isEdit ? 'Save' : 'Create'}
                                    </PrimaryButton>

                                    {isEdit && (
                                        <SecondaryButton
                                            type="button"
                                            onClick={runTest}
                                            disabled={testing}
                                        >
                                            {testing
                                                ? 'Testing...'
                                                : 'Test connection'}
                                        </SecondaryButton>
                                    )}

                                    {isEdit && (
                                        <DangerButton
                                            type="button"
                                            onClick={onDelete}
                                        >
                                            Delete
                                        </DangerButton>
                                    )}
                                </div>

                                {testError && (
                                    <div className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                                        {testError}
                                    </div>
                                )}

                                {isEdit && (
                                    <div className="rounded-md border bg-gray-50 px-4 py-3">
                                        <div className="text-sm font-medium text-gray-900">
                                            Schema snapshot
                                        </div>
                                        <div className="mt-1 text-sm text-gray-600">
                                            {schemaSummary ||
                                                'No schema snapshot yet. Test the connection to capture tables and columns.'}
                                        </div>
                                    </div>
                                )}
                            </form>
                        </div>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}

