import ApplicationLogo from '@/Components/ApplicationLogo';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import { Head, Link, usePage } from '@inertiajs/react';

export default function Welcome({ canLogin, canRegister }) {
    const user = usePage().props?.auth?.user;

    return (
        <>
            <Head title="AI SQL" />
            <div className="min-h-screen bg-zinc-950 text-zinc-100">
                <div className="pointer-events-none absolute inset-0 overflow-hidden">
                    <div className="absolute -top-32 left-1/2 h-[520px] w-[820px] -translate-x-1/2 rounded-full bg-indigo-500/20 blur-3xl" />
                    <div className="absolute bottom-[-240px] right-[-220px] h-[520px] w-[520px] rounded-full bg-emerald-400/10 blur-3xl" />
                    <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(255,255,255,0.08),transparent_52%)]" />
                </div>

                <div className="relative mx-auto w-full max-w-6xl px-6 py-10">
                    <header className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <ApplicationLogo className="h-9 w-9 text-indigo-300" />
                            <div className="leading-none">
                                <div className="text-sm font-semibold tracking-wide text-zinc-100">
                                    AI SQL
                                </div>
                                <div className="mt-1 text-xs text-zinc-400">
                                    Ask. Approve. Explore.
                                </div>
                            </div>
                        </div>

                        <nav className="flex items-center gap-2">
                            {user ? (
                                <Link href={route('dashboard')}>
                                    <PrimaryButton>Dashboard</PrimaryButton>
                                </Link>
                            ) : (
                                <>
                                    {canLogin && (
                                        <Link href={route('login')}>
                                            <SecondaryButton>
                                                Log in
                                            </SecondaryButton>
                                        </Link>
                                    )}
                                    {canRegister && (
                                        <Link href={route('register')}>
                                            <PrimaryButton>
                                                Create account
                                            </PrimaryButton>
                                        </Link>
                                    )}
                                </>
                            )}
                        </nav>
                    </header>

                    <main className="mt-14 grid gap-10 lg:grid-cols-12 lg:items-start">
                        <section className="lg:col-span-7">
                            <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-zinc-200">
                                <span className="h-1.5 w-1.5 rounded-full bg-emerald-300" />
                                Natural language → SQL (read-only)
                            </div>

                            <h1 className="mt-5 text-4xl font-semibold leading-tight tracking-tight text-white sm:text-5xl">
                                Talk to your database like a teammate.
                            </h1>

                            <p className="mt-5 max-w-xl text-base leading-relaxed text-zinc-300">
                                Connect MySQL/MariaDB, generate safe SQL from a
                                question, review it before running, then
                                visualize results and export CSV/PDF.
                            </p>

                            <div className="mt-7 flex flex-wrap items-center gap-3">
                                {user ? (
                                    <>
                                        <Link href={route('chat.index')}>
                                            <PrimaryButton>
                                                Open chat
                                            </PrimaryButton>
                                        </Link>
                                        <Link href={route('connections.index')}>
                                            <SecondaryButton>
                                                Manage connections
                                            </SecondaryButton>
                                        </Link>
                                    </>
                                ) : (
                                    <>
                                        <Link href={route('register')}>
                                            <PrimaryButton>
                                                Get started
                                            </PrimaryButton>
                                        </Link>
                                        <Link href={route('login')}>
                                            <SecondaryButton>
                                                I already have an account
                                            </SecondaryButton>
                                        </Link>
                                    </>
                                )}
                            </div>

                            <div className="mt-10 grid gap-4 sm:grid-cols-3">
                                <div className="rounded-xl border border-white/10 bg-white/5 p-4">
                                    <div className="text-sm font-semibold text-white">
                                        Approval gate
                                    </div>
                                    <div className="mt-1 text-sm text-zinc-300">
                                        See SQL before it runs.
                                    </div>
                                </div>
                                <div className="rounded-xl border border-white/10 bg-white/5 p-4">
                                    <div className="text-sm font-semibold text-white">
                                        Safety limits
                                    </div>
                                    <div className="mt-1 text-sm text-zinc-300">
                                        SELECT-only + row limit + timeout.
                                    </div>
                                </div>
                                <div className="rounded-xl border border-white/10 bg-white/5 p-4">
                                    <div className="text-sm font-semibold text-white">
                                        Exports
                                    </div>
                                    <div className="mt-1 text-sm text-zinc-300">
                                        CSV for data, PDF for sharing.
                                    </div>
                                </div>
                            </div>
                        </section>

                        <aside className="lg:col-span-5">
                            <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
                                <div className="text-sm font-semibold text-white">
                                    How it works
                                </div>
                                <ol className="mt-4 space-y-3 text-sm text-zinc-200">
                                    <li className="flex gap-3">
                                        <span className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-indigo-500/20 text-indigo-200">
                                            1
                                        </span>
                                        <span>
                                            Add a database connection and click
                                            Test to capture tables/columns.
                                        </span>
                                    </li>
                                    <li className="flex gap-3">
                                        <span className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-indigo-500/20 text-indigo-200">
                                            2
                                        </span>
                                        <span>
                                            Ask a question. The app generates
                                            SQL and explains it.
                                        </span>
                                    </li>
                                    <li className="flex gap-3">
                                        <span className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-indigo-500/20 text-indigo-200">
                                            3
                                        </span>
                                        <span>
                                            Approve and run. Explore results,
                                            chart them, export CSV/PDF.
                                        </span>
                                    </li>
                                </ol>

                                <div className="mt-6 rounded-xl border border-white/10 bg-black/20 p-4">
                                    <div className="text-xs font-semibold uppercase tracking-wide text-zinc-300">
                                        Defaults
                                    </div>
                                    <div className="mt-2 grid gap-2 text-sm text-zinc-200">
                                        <div className="flex items-center justify-between gap-4">
                                            <span className="text-zinc-400">
                                                Dialect
                                            </span>
                                            <span>MySQL</span>
                                        </div>
                                        <div className="flex items-center justify-between gap-4">
                                            <span className="text-zinc-400">
                                                Export
                                            </span>
                                            <span>CSV / PDF</span>
                                        </div>
                                        <div className="flex items-center justify-between gap-4">
                                            <span className="text-zinc-400">
                                                Policy
                                            </span>
                                            <span>Read-only</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </aside>
                    </main>

                    <footer className="mt-16 border-t border-white/10 pt-8 text-xs text-zinc-500">
                        Built for safe, fast ad-hoc database exploration.
                    </footer>
                </div>
            </div>
        </>
    );
}

