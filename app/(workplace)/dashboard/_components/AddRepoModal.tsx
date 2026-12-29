
"use client";

import {
    useState,
    useEffect,
    useCallback
} from "react";

import type { FormEvent } from "react";

import { FaGithub } from "react-icons/fa";

import {
    X,
    Link,
    GitCommit,
    GitPullRequest,
    Loader2,
    AlertCircle,
    ArrowRight,
    CheckCircle2,
    Copy,
    Check,
    ExternalLink,
    Eye,
    EyeOff,
    RefreshCw,
    Trash2
} from "lucide-react";


// ================= TYPES =================

interface Props {
    isOpen: boolean;
    onClose: () => void;
    projectId: string;
    onConnected?: () => void;
}

interface GitHubIntegration {
    id: string;
    repositoryId: number;
    repository: string | null;
    repoLink: string | null;
    webhookUrl: string;
    webhookSecret: string;
    isActive: boolean;
    createdAt?: string;
}

type IntegrationStatus =
    | "not_connected"
    | "pending"
    | "connected";

type CopiedField = "url" | "secret" | null;


// ================= COMPONENT =================

export default function AddRepoModal({
    isOpen,
    onClose,
    projectId,
    onConnected
}: Props) {

    if (!isOpen) return null;

    return (
        <RepoModalContent
            key={projectId}
            projectId={projectId}
            onClose={onClose}
            onConnected={onConnected}
        />
    );
}


// ================= MODAL CONTENT =================

function RepoModalContent({
    projectId,
    onClose,
    onConnected
}: Omit<Props, "isOpen">) {

    // ================= STATE =================

    const [status, setStatus] =
        useState<IntegrationStatus | null>(null);

    const [integration, setIntegration] =
        useState<GitHubIntegration | null>(null);

    const [repoLink, setRepoLink] = useState("");

    const [initialLoading, setInitialLoading] =
        useState(true);

    const [loading, setLoading] = useState(false);

    const [checking, setChecking] = useState(false);

    const [deleting, setDeleting] = useState(false);

    const [confirmDelete, setConfirmDelete] =
        useState(false);

    const [error, setError] = useState("");

    const [notice, setNotice] = useState("");

    const [showSecret, setShowSecret] =
        useState(false);

    const [copied, setCopied] =
        useState<CopiedField>(null);


    // ================= API ENDPOINT =================

    const endpoint =
        `/api/project/${projectId}/github`;


    // ================= BUSY STATE =================

    const busy =
        initialLoading ||
        loading ||
        checking ||
        deleting;


    // ================= FETCH INTEGRATION =================

    const fetchIntegration = useCallback(async (
        signal?: AbortSignal
    ) => {

        const response = await fetch(endpoint, {

            method: "GET",

            cache: "no-store",

            signal

        });

        const result = await response.json();

        if (!response.ok) {

            throw new Error(
                result.message ||
                "Could not retrieve GitHub integration."
            );

        }

        if (signal?.aborted) return null;

        const nextStatus: IntegrationStatus =
            result.status;

        setStatus(nextStatus);

        setIntegration(result.data ?? null);

        return nextStatus;

    }, [endpoint]);


    // ================= LOAD EXISTING INTEGRATION =================

    useEffect(() => {

        const controller = new AbortController();

        const loadIntegration = async () => {

            try {

                await fetchIntegration(
                    controller.signal
                );

            } catch (error) {

                if (controller.signal.aborted) return;

                setError(
                    error instanceof Error
                        ? error.message
                        : "Could not load integration."
                );

            } finally {

                if (!controller.signal.aborted) {

                    setInitialLoading(false);

                }

            }

        };

        void loadIntegration();

        return () => controller.abort();

    }, [fetchIntegration]);


    // ================= CLOSE MODAL =================

    const handleClose = () => {

        if (busy) return;

        onClose();

    };


    // ================= COPY TO CLIPBOARD =================

    const handleCopy = async (
        value: string,
        field: "url" | "secret"
    ) => {

        try {

            await navigator.clipboard.writeText(value);

            setCopied(field);

            setError("");

        } catch {

            setError("Could not copy to clipboard.");

        }

    };


    // ================= ADD REPOSITORY =================

    const handleSubmit = async (
        event: FormEvent<HTMLFormElement>
    ) => {

        event.preventDefault();

        if (busy) return;

        setError("");
        setNotice("");

        const url = repoLink.trim();

        const githubRegex =
            /^https:\/\/github\.com\/[a-zA-Z0-9_.-]+\/[a-zA-Z0-9_.-]+\/?$/;

        if (!githubRegex.test(url)) {

            setError(
                "Enter a valid GitHub repository URL."
            );

            return;

        }

        try {

            setLoading(true);

            const response = await fetch(endpoint, {

                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    repoLink: url
                })

            });

            const result = await response.json();


            // ================= EXISTING INTEGRATION =================

            if (response.status === 409) {

                const existingStatus =
                    await fetchIntegration();

                if (existingStatus === "pending") {

                    setNotice(
                        "Existing repository found. Resume webhook setup below."
                    );

                }

                if (existingStatus === "connected") {

                    onConnected?.();

                }

                return;

            }


            // ================= HANDLE ERROR =================

            if (!response.ok) {

                throw new Error(
                    result.message ||
                    "Could not add repository."
                );

            }


            // ================= SAVE CONFIGURATION =================

            setIntegration(result.data);

            setStatus(
                result.data.isActive
                    ? "connected"
                    : "pending"
            );

            setShowSecret(false);

            setCopied(null);

            setRepoLink("");

        } catch (error) {

            setError(
                error instanceof Error
                    ? error.message
                    : "Something went wrong."
            );

        } finally {

            setLoading(false);

        }

    };


    // ================= CHECK CONNECTION =================

    const handleCheckConnection = async () => {

        if (busy) return;

        try {

            setChecking(true);

            setError("");
            setNotice("");

            const nextStatus =
                await fetchIntegration();

            if (nextStatus === "connected") {

                setShowSecret(false);

                setCopied(null);

                if (status !== "connected") {

                    onConnected?.();

                }

            } else if (nextStatus === "pending") {

                setNotice(
                    "Webhook activation is still pending. Complete the GitHub configuration and try again."
                );

            } else {

                setConfirmDelete(false);

            }

        } catch (error) {

            setError(
                error instanceof Error
                    ? error.message
                    : "Could not check connection."
            );

        } finally {

            setChecking(false);

        }

    };


    // ================= DISCONNECT REPOSITORY =================

    const handleDisconnect = async () => {

        if (busy || !confirmDelete) return;

        try {

            setDeleting(true);

            setError("");
            setNotice("");

            const response = await fetch(endpoint, {

                method: "DELETE"

            });

            const result = await response.json();

            if (!response.ok && response.status !== 404) {

                throw new Error(
                    result.message ||
                    "Could not disconnect repository."
                );

            }


            // ================= RESET STATE =================

            setIntegration(null);

            setStatus("not_connected");

            setRepoLink("");

            setShowSecret(false);

            setCopied(null);

            setConfirmDelete(false);

            setNotice(
                "Local integration removed. Remove the old webhook from GitHub if it exists."
            );

            onConnected?.();

        } catch (error) {

            setError(
                error instanceof Error
                    ? error.message
                    : "Something went wrong."
            );

        } finally {

            setDeleting(false);

        }

    };


    // ================= REPOSITORY URL =================

    const repositoryUrl = integration?.repoLink
        ?.replace(/\/$/, "") ?? null;


    // ================= UI =================

    return (

        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
            onClick={handleClose}
        >

            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="repo-modal-title"
                onClick={(event) => event.stopPropagation()}
                className="max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-2xl border border-border bg-background shadow-2xl"
            >

                {/* ================= HEADER ================= */}

                <div className="flex items-start gap-3 border-b border-border p-5">

                    <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary">

                        <FaGithub size={25} />

                    </div>

                    <div className="flex-1">

                        <h2
                            id="repo-modal-title"
                            className="text-lg font-semibold text-foreground"
                        >
                            GitHub Integration
                        </h2>

                        <p className="mt-1 text-xs text-muted">

                            Bring repository activity into your project.

                        </p>

                    </div>

                    <button
                        type="button"
                        onClick={handleClose}
                        disabled={busy}
                        aria-label="Close modal"
                        className="rounded-lg p-1.5 text-muted transition hover:bg-surface-hover hover:text-foreground disabled:opacity-50"
                    >

                        <X size={18} />

                    </button>

                </div>


                {/* ================= INITIAL LOADING ================= */}

                {initialLoading && (

                    <div className="flex min-h-48 flex-col items-center justify-center gap-3 p-5">

                        <Loader2
                            size={26}
                            className="animate-spin text-primary"
                        />

                        <p className="text-sm text-muted">

                            Checking GitHub integration...

                        </p>

                    </div>

                )}


                {/* ================= INITIAL FETCH ERROR ================= */}

                {!initialLoading && status === null && (

                    <div className="space-y-4 p-5">

                        <p className="text-sm text-muted">

                            Could not retrieve the current integration status.

                        </p>

                        <button
                            type="button"
                            onClick={handleCheckConnection}
                            disabled={busy}
                            className="flex w-full items-center justify-center gap-2 rounded-lg border border-border bg-surface px-4 py-3 text-sm text-foreground hover:bg-surface-hover disabled:opacity-50"
                        >

                            <RefreshCw
                                size={16}
                                className={checking ? "animate-spin" : ""}
                            />

                            Retry

                        </button>

                    </div>

                )}


                {/* ================= PROGRESS ================= */}

                {!initialLoading && status !== null && (

                    <div className="flex items-center gap-3 border-b border-border px-5 py-4">

                        <div className="flex items-center gap-2">

                            {status !== "not_connected" ? (

                                <CheckCircle2
                                    size={18}
                                    className="text-green-400"
                                />

                            ) : (

                                <span className="flex size-6 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">
                                    1
                                </span>

                            )}

                            <span className="text-xs font-medium text-foreground">

                                Add Repository

                            </span>

                        </div>

                        <div className="h-px flex-1 bg-border" />

                        <div className="flex items-center gap-2">

                            {status === "connected" ? (

                                <CheckCircle2
                                    size={18}
                                    className="text-green-400"
                                />

                            ) : (

                                <span className={`flex size-6 items-center justify-center rounded-full text-xs font-semibold ${
                                    status === "pending"
                                        ? "bg-primary text-primary-foreground"
                                        : "bg-surface-hover text-muted"
                                }`}>
                                    2
                                </span>

                            )}

                            <span className={`text-xs font-medium ${
                                status === "not_connected"
                                    ? "text-muted"
                                    : "text-foreground"
                            }`}>

                                Configure Webhook

                            </span>

                        </div>

                    </div>

                )}


                {/* ================= NOT CONNECTED ================= */}

                {!initialLoading && status === "not_connected" && (

                    <form onSubmit={handleSubmit}>

                        <div className="space-y-5 p-5">

                            {/* Repository URL */}

                            <div className="space-y-2">

                                <label
                                    htmlFor="repoLink"
                                    className="text-sm font-medium text-foreground"
                                >

                                    Repository URL

                                </label>

                                <div className="flex items-center gap-3 rounded-lg border border-border bg-surface px-3 focus-within:border-primary">

                                    <Link
                                        size={17}
                                        className="shrink-0 text-muted"
                                    />

                                    <input
                                        id="repoLink"
                                        type="url"
                                        value={repoLink}
                                        onChange={(event) => {

                                            setRepoLink(event.target.value);

                                            setError("");

                                        }}
                                        placeholder="https://github.com/owner/repository"
                                        required
                                        disabled={busy}
                                        className="w-full bg-transparent py-3 text-sm text-foreground outline-none placeholder:text-muted"
                                    />

                                </div>

                                <p className="text-xs text-muted">

                                    Enter the public GitHub repository associated with this project.

                                </p>

                            </div>


                            {/* Repository Activity */}

                            <div className="space-y-4 rounded-xl border border-border bg-surface p-4">

                                <h3 className="text-sm font-medium text-foreground">

                                    Repository Activity

                                </h3>

                                <div className="flex items-center gap-3">

                                    <GitCommit
                                        size={18}
                                        className="text-green-400"
                                    />

                                    <span className="text-sm text-muted">

                                        Push and commit events

                                    </span>

                                </div>

                                <div className="flex items-center gap-3">

                                    <GitPullRequest
                                        size={18}
                                        className="text-violet-400"
                                    />

                                    <span className="text-sm text-muted">

                                        Pull request events

                                    </span>

                                </div>

                                <p className="border-t border-border pt-3 text-xs leading-relaxed text-muted">

                                    GitHub activity will appear in project chat after webhook configuration.

                                </p>

                            </div>

                        </div>


                        {/* Footer */}

                        <div className="flex justify-end gap-3 border-t border-border p-5">

                            <button
                                type="button"
                                onClick={handleClose}
                                disabled={busy}
                                className="rounded-lg border border-border px-4 py-2.5 text-sm text-muted transition hover:bg-surface-hover hover:text-foreground disabled:opacity-50"
                            >

                                Cancel

                            </button>

                            <button
                                type="submit"
                                disabled={busy || !repoLink.trim()}
                                className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground transition hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-50"
                            >

                                {loading ? (

                                    <>

                                        <Loader2
                                            size={16}
                                            className="animate-spin"
                                        />

                                        Adding...

                                    </>

                                ) : (

                                    <>

                                        Add Repository

                                        <ArrowRight size={16} />

                                    </>

                                )}

                            </button>

                        </div>

                    </form>

                )}


                {/* ================= PENDING SETUP ================= */}

                {!initialLoading &&
                    status === "pending" &&
                    integration && (

                    <div className="space-y-5 p-5">

                        {/* Pending Repository */}

                        <div className="rounded-xl border border-amber-500/20 bg-amber-500/5 p-4">

                            <div className="flex items-center gap-2 text-amber-400">

                                <AlertCircle size={18} />

                                <span className="text-sm font-medium">

                                    Webhook setup pending

                                </span>

                            </div>

                            <p className="mt-2 break-all text-xs text-muted">

                                {integration.repository ?? integration.repoLink}

                            </p>

                            <p className="mt-2 text-xs leading-relaxed text-muted">

                                Your repository is saved. You can resume webhook configuration at any time.

                            </p>

                        </div>


                        {/* Payload URL */}

                        <div className="space-y-2">

                            <label className="text-sm font-medium text-foreground">

                                Payload URL

                            </label>

                            <div className="flex items-center gap-2 rounded-lg border border-border bg-surface p-3">

                                <code className="min-w-0 flex-1 break-all text-xs text-muted">

                                    {integration.webhookUrl}

                                </code>

                                <button
                                    type="button"
                                    aria-label="Copy payload URL"
                                    onClick={() => handleCopy(
                                        integration.webhookUrl,
                                        "url"
                                    )}
                                    className="shrink-0 rounded-md p-1.5 text-muted hover:bg-surface-hover hover:text-primary"
                                >

                                    {copied === "url" ? (

                                        <Check
                                            size={17}
                                            className="text-green-400"
                                        />

                                    ) : (

                                        <Copy size={17} />

                                    )}

                                </button>

                            </div>

                        </div>


                        {/* Webhook Secret */}

                        <div className="space-y-2">

                            <label className="text-sm font-medium text-foreground">

                                Webhook Secret

                            </label>

                            <div className="flex items-center gap-2 rounded-lg border border-border bg-surface p-3">

                                <input
                                    type={showSecret ? "text" : "password"}
                                    value={integration.webhookSecret}
                                    readOnly
                                    aria-label="Webhook secret"
                                    className="min-w-0 flex-1 bg-transparent font-mono text-xs text-muted outline-none"
                                />

                                <button
                                    type="button"
                                    aria-label={showSecret ? "Hide secret" : "Show secret"}
                                    onClick={() => setShowSecret(
                                        (previous) => !previous
                                    )}
                                    className="rounded-md p-1.5 text-muted hover:bg-surface-hover hover:text-primary"
                                >

                                    {showSecret ? (

                                        <EyeOff size={17} />

                                    ) : (

                                        <Eye size={17} />

                                    )}

                                </button>

                                <button
                                    type="button"
                                    aria-label="Copy webhook secret"
                                    onClick={() => handleCopy(
                                        integration.webhookSecret,
                                        "secret"
                                    )}
                                    className="rounded-md p-1.5 text-muted hover:bg-surface-hover hover:text-primary"
                                >

                                    {copied === "secret" ? (

                                        <Check
                                            size={17}
                                            className="text-green-400"
                                        />

                                    ) : (

                                        <Copy size={17} />

                                    )}

                                </button>

                            </div>

                            <p className="text-xs text-muted">

                                Keep this secret private. It verifies incoming GitHub events.

                            </p>

                        </div>


                        {/* Configuration Instructions */}

                        <div className="space-y-3 rounded-xl border border-border bg-surface p-4">

                            <h3 className="text-sm font-medium text-foreground">

                                Webhook Configuration

                            </h3>

                            <div className="space-y-2 text-xs leading-relaxed text-muted">

                                <p>
                                    1. Open your GitHub repository settings.
                                </p>

                                <p>
                                    2. Navigate to Webhooks → Add webhook. If you already created one, edit the existing webhook.
                                </p>

                                <p>
                                    3. Paste the Payload URL and Secret.
                                </p>

                                <p>
                                    4. Set Content type to application/json.
                                </p>

                                <p>
                                    5. Keep SSL verification enabled.
                                </p>

                                <p>
                                    6. Select individual events: Pushes and Pull requests.
                                </p>

                                <p>
                                    7. Keep Active checked and save the webhook.
                                </p>

                                <p>
                                    8. Return here and click Check Connection. If the original ping failed, redeliver it from Recent Deliveries.
                                </p>

                            </div>

                        </div>


                        {/* GitHub Settings */}

                        {repositoryUrl && (

                            <a
                                href={`${repositoryUrl}/settings/hooks`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex w-full items-center justify-center gap-2 rounded-lg border border-border bg-surface px-4 py-3 text-sm font-medium text-foreground transition hover:bg-surface-hover"
                            >

                                <FaGithub size={18} />

                                Open GitHub Settings

                                <ExternalLink size={14} />

                            </a>

                        )}


                        {/* Check Connection */}

                        <button
                            type="button"
                            onClick={handleCheckConnection}
                            disabled={busy}
                            className="flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 py-3 text-sm font-medium text-primary-foreground transition hover:bg-primary-hover disabled:opacity-50"
                        >

                            <RefreshCw
                                size={17}
                                className={checking ? "animate-spin" : ""}
                            />

                            {checking
                                ? "Checking Connection..."
                                : "Check Connection"}

                        </button>

                    </div>

                )}


                {/* ================= CONNECTED ================= */}

                {!initialLoading &&
                    status === "connected" &&
                    integration && (

                    <div className="space-y-5 p-5">

                        {/* Connected Status */}

                        <div className="rounded-xl border border-green-500/20 bg-green-500/5 p-4">

                            <div className="flex items-center gap-2 text-green-400">

                                <CheckCircle2 size={20} />

                                <span className="text-sm font-medium">

                                    Repository Connected

                                </span>

                            </div>

                            <p className="mt-2 break-all text-sm text-foreground">

                                {integration.repository ?? integration.repoLink}

                            </p>

                            <p className="mt-2 text-xs text-muted">

                                Webhook activation has been verified.

                            </p>

                        </div>


                        {/* Repository Details */}

                        <div className="space-y-4 rounded-xl border border-border bg-surface p-4">

                            <h3 className="text-sm font-medium text-foreground">

                                Integration Details

                            </h3>

                            <div className="flex items-center justify-between gap-3">

                                <span className="text-xs text-muted">

                                    Repository ID

                                </span>

                                <span className="font-mono text-xs text-foreground">

                                    {integration.repositoryId}

                                </span>

                            </div>

                            <div className="flex items-center justify-between">

                                <span className="text-xs text-muted">

                                    Activation Status

                                </span>

                                <span className="flex items-center gap-1.5 text-xs text-green-400">

                                    <span className="size-2 rounded-full bg-green-400" />

                                    Active

                                </span>

                            </div>

                            <div className="space-y-3 border-t border-border pt-4">

                                <div className="flex items-center gap-3">

                                    <GitCommit
                                        size={18}
                                        className="text-green-400"
                                    />

                                    <span className="text-sm text-muted">

                                        Push and commit events

                                    </span>

                                </div>

                                <div className="flex items-center gap-3">

                                    <GitPullRequest
                                        size={18}
                                        className="text-violet-400"
                                    />

                                    <span className="text-sm text-muted">

                                        Pull request events

                                    </span>

                                </div>

                            </div>

                        </div>


                        {/* Repository Link */}

                        {repositoryUrl && (

                            <>

                                <a
                                    href={repositoryUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="flex w-full items-center justify-center gap-2 rounded-lg border border-border bg-surface px-4 py-3 text-sm font-medium text-foreground transition hover:bg-surface-hover"
                                >

                                    <FaGithub size={18} />

                                    View Repository

                                    <ExternalLink size={14} />

                                </a>

                                <a
                                    href={`${repositoryUrl}/settings/hooks`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="flex w-full items-center justify-center gap-2 rounded-lg border border-border px-4 py-3 text-sm text-muted transition hover:bg-surface-hover hover:text-foreground"
                                >

                                    Manage GitHub Webhook

                                    <ExternalLink size={14} />

                                </a>

                            </>

                        )}

                    </div>

                )}


                {/* ================= REMOVE INTEGRATION ================= */}

                {!initialLoading && integration && (

                    <div className="space-y-3 px-5 pb-5">

                        {!confirmDelete ? (

                            <button
                                type="button"
                                onClick={() => setConfirmDelete(true)}
                                disabled={busy}
                                className="flex w-full items-center justify-center gap-2 rounded-lg border border-red-500/20 px-4 py-2.5 text-sm text-red-400 transition hover:bg-red-500/10 disabled:opacity-50"
                            >

                                <Trash2 size={16} />

                                {status === "pending"
                                    ? "Remove Repository"
                                    : "Disconnect Repository"}

                            </button>

                        ) : (

                            <div className="space-y-3 rounded-xl border border-red-500/20 bg-red-500/5 p-4">

                                <div className="flex items-center gap-2 text-red-400">

                                    <AlertCircle size={18} />

                                    <h3 className="text-sm font-medium">

                                        Remove GitHub Integration?

                                    </h3>

                                </div>

                                <p className="text-xs leading-relaxed text-muted">

                                    Repository events will no longer be accepted by this integration. Existing activity messages will remain in project chat.

                                </p>

                                <p className="text-xs leading-relaxed text-muted">

                                    You must also remove the old webhook from GitHub repository settings if one exists.

                                </p>

                                <div className="flex justify-end gap-2">

                                    <button
                                        type="button"
                                        onClick={() => setConfirmDelete(false)}
                                        disabled={busy}
                                        className="rounded-lg border border-border px-3 py-2 text-xs text-muted hover:bg-surface-hover disabled:opacity-50"
                                    >

                                        Cancel

                                    </button>

                                    <button
                                        type="button"
                                        onClick={handleDisconnect}
                                        disabled={busy}
                                        className="flex items-center gap-2 rounded-lg bg-red-600 px-3 py-2 text-xs font-medium text-white hover:bg-red-700 disabled:opacity-50"
                                    >

                                        {deleting ? (

                                            <>

                                                <Loader2
                                                    size={14}
                                                    className="animate-spin"
                                                />

                                                Removing...

                                            </>

                                        ) : (

                                            "Confirm Removal"

                                        )}

                                    </button>

                                </div>

                            </div>

                        )}

                    </div>

                )}


                {/* ================= NOTICE ================= */}

                {notice && (

                    <div
                        role="status"
                        className="mx-5 mb-5 flex items-start gap-2 rounded-lg border border-border bg-surface p-3 text-xs leading-relaxed text-muted"
                    >

                        <AlertCircle
                            size={16}
                            className="mt-0.5 shrink-0"
                        />

                        {notice}

                    </div>

                )}


                {/* ================= ERROR ================= */}

                {error && (

                    <div
                        role="alert"
                        className="mx-5 mb-5 flex items-start gap-2 rounded-lg border border-red-500/20 bg-red-500/10 p-3 text-xs text-red-400"
                    >

                        <AlertCircle
                            size={16}
                            className="shrink-0"
                        />

                        {error}

                    </div>

                )}


                {/* ================= FOOTER ================= */}

                {!initialLoading &&
                    status !== "not_connected" && (

                    <div className="flex justify-end border-t border-border p-5">

                        <button
                            type="button"
                            onClick={handleClose}
                            disabled={busy}
                            className="flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground transition hover:bg-primary-hover disabled:opacity-50"
                        >

                            {status === "connected" ? (

                                <>

                                    <Check size={17} />

                                    Done

                                </>

                            ) : (

                                "Close"

                            )}

                        </button>

                    </div>

                )}

            </div>

        </div>

    );

}
