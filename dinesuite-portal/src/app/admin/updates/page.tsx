// src/app/admin/updates/page.tsx
'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { fetchWithAuth } from '@/lib/api';
import {
    Upload,
    Package,
    Trash2,
    RefreshCw,
    CheckCircle,
    AlertCircle,
    FileText,
    HardDrive,
    Loader2,
    CloudUpload
} from 'lucide-react';

interface ReleaseFile {
    name: string;
    size: number;
    lastModified: string;
    url: string;
}

interface ReleaseInfo {
    hasUpdate: boolean;
    version?: string;
    manifest?: string;
    files: ReleaseFile[];
}

function formatBytes(bytes: number): string {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

export default function UpdatesPage() {
    const [release, setRelease] = useState<ReleaseInfo | null>(null);
    const [loading, setLoading] = useState(true);
    const [uploading, setUploading] = useState(false);
    const [uploadProgress, setUploadProgress] = useState(0);
    const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
    const [dragOver, setDragOver] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const fetchRelease = useCallback(async () => {
        setLoading(true);
        try {
            const res = await fetchWithAuth('/api/updates/latest');
            if (res.ok) {
                const data = await res.json();
                setRelease(data);
            }
        } catch (e) {
            console.error('Failed to fetch release info:', e);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchRelease();
    }, [fetchRelease]);

    async function handleUpload(files: FileList | File[]) {
        if (!files || files.length === 0) return;

        setUploading(true);
        setUploadProgress(0);
        setMessage(null);

        try {
            const formData = new FormData();
            Array.from(files).forEach(f => formData.append('files', f));

            // Use XMLHttpRequest for progress tracking
            await new Promise<void>((resolve, reject) => {
                const xhr = new XMLHttpRequest();
                const token = localStorage.getItem('token');

                xhr.upload.addEventListener('progress', (e) => {
                    if (e.lengthComputable) {
                        setUploadProgress(Math.round((e.loaded / e.total) * 100));
                    }
                });

                xhr.addEventListener('load', () => {
                    if (xhr.status >= 200 && xhr.status < 300) {
                        resolve();
                    } else {
                        reject(new Error(`Upload failed: ${xhr.statusText}`));
                    }
                });

                xhr.addEventListener('error', () => reject(new Error('Upload failed')));

                xhr.open('POST', `${process.env.NEXT_PUBLIC_API_URL}/api/updates/publish`);
                if (token) xhr.setRequestHeader('Authorization', `Bearer ${token}`);
                xhr.send(formData);
            });

            setMessage({ type: 'success', text: `Successfully uploaded ${files.length} file(s)` });
            fetchRelease();
        } catch (err: unknown) {
            const msg = err instanceof Error ? err.message : 'Upload failed';
            setMessage({ type: 'error', text: msg });
        } finally {
            setUploading(false);
            setUploadProgress(0);
        }
    }

    async function handleDelete(filename: string) {
        if (!confirm(`Delete "${filename}"? This cannot be undone.`)) return;

        try {
            const res = await fetchWithAuth(`/api/updates/${encodeURIComponent(filename)}`, {
                method: 'DELETE'
            });
            if (res.ok) {
                setMessage({ type: 'success', text: `Deleted ${filename}` });
                fetchRelease();
            } else {
                setMessage({ type: 'error', text: 'Failed to delete file' });
            }
        } catch {
            setMessage({ type: 'error', text: 'Failed to delete file' });
        }
    }

    function handleDrop(e: React.DragEvent) {
        e.preventDefault();
        setDragOver(false);
        handleUpload(e.dataTransfer.files);
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Software Updates</h1>
                    <p className="text-sm text-slate-500 mt-1">
                        Upload new POS builds here. All connected POS devices will automatically detect and install updates.
                    </p>
                </div>
                <button
                    onClick={fetchRelease}
                    disabled={loading}
                    className="flex items-center gap-2 px-4 py-2 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors text-sm font-medium disabled:opacity-50"
                >
                    <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                    Refresh
                </button>
            </div>

            {/* Status Message */}
            {message && (
                <div className={`flex items-center gap-3 p-4 rounded-lg border ${message.type === 'success'
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-800 dark:bg-emerald-900/20 dark:border-emerald-800 dark:text-emerald-300'
                        : 'bg-red-50 border-red-200 text-red-800 dark:bg-red-900/20 dark:border-red-800 dark:text-red-300'
                    }`}>
                    {message.type === 'success' ? <CheckCircle className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
                    <span className="text-sm font-medium">{message.text}</span>
                    <button onClick={() => setMessage(null)} className="ml-auto text-xs opacity-60 hover:opacity-100">✕</button>
                </div>
            )}

            {/* Current Release Info */}
            <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-6">
                <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900/30 rounded-lg flex items-center justify-center">
                        <Package className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                    </div>
                    <div>
                        <h2 className="font-semibold text-slate-900 dark:text-white">Current Release</h2>
                        {release?.hasUpdate ? (
                            <p className="text-sm text-emerald-600 dark:text-emerald-400 font-medium">
                                v{release.version} — {release.files.length} artifact(s)
                            </p>
                        ) : (
                            <p className="text-sm text-slate-500">No release published yet</p>
                        )}
                    </div>
                </div>

                {release?.hasUpdate && release.files.length > 0 && (
                    <div className="border border-slate-100 dark:border-slate-800 rounded-lg overflow-hidden">
                        <table className="w-full text-sm">
                            <thead className="bg-slate-50 dark:bg-slate-100 dark:bg-slate-800/50">
                                <tr>
                                    <th className="text-left px-4 py-2.5 text-xs font-semibold text-slate-500 uppercase tracking-wider">File</th>
                                    <th className="text-left px-4 py-2.5 text-xs font-semibold text-slate-500 uppercase tracking-wider">Size</th>
                                    <th className="text-left px-4 py-2.5 text-xs font-semibold text-slate-500 uppercase tracking-wider">Modified</th>
                                    <th className="text-right px-4 py-2.5 text-xs font-semibold text-slate-500 uppercase tracking-wider">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                                {release.files.map((file) => (
                                    <tr key={file.name} className="hover:bg-slate-50 dark:hover:bg-slate-50 dark:bg-slate-800/30 transition-colors">
                                        <td className="px-4 py-3">
                                            <div className="flex items-center gap-2">
                                                {file.name.endsWith('.yml') || file.name.endsWith('.yaml')
                                                    ? <FileText className="w-4 h-4 text-amber-500" />
                                                    : <HardDrive className="w-4 h-4 text-slate-500 dark:text-slate-400" />
                                                }
                                                <span className="font-mono text-slate-800 dark:text-slate-200">{file.name}</span>
                                            </div>
                                        </td>
                                        <td className="px-4 py-3 text-slate-500">{formatBytes(file.size)}</td>
                                        <td className="px-4 py-3 text-slate-500">
                                            {new Date(file.lastModified).toLocaleDateString('en-IN', {
                                                day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit'
                                            })}
                                        </td>
                                        <td className="px-4 py-3 text-right">
                                            <button
                                                onClick={() => handleDelete(file.name)}
                                                className="p-1.5 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-md transition-colors"
                                                title="Delete"
                                            >
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* Upload Zone */}
            <div
                className={`relative border-2 border-dashed rounded-xl p-10 text-center transition-all ${dragOver
                        ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                        : 'border-slate-300 dark:border-slate-700 hover:border-blue-400 dark:hover:border-blue-600'
                    }`}
                onDragOver={e => { e.preventDefault(); setDragOver(true); }}
                onDragLeave={() => setDragOver(false)}
                onDrop={handleDrop}
            >
                {uploading ? (
                    <div className="space-y-4">
                        <Loader2 className="w-10 h-10 text-blue-500 animate-spin mx-auto" />
                        <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
                            Uploading... {uploadProgress}%
                        </p>
                        <div className="w-64 mx-auto bg-slate-200 dark:bg-slate-700 rounded-full h-2">
                            <div
                                className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                                style={{ width: `${uploadProgress}%` }}
                            />
                        </div>
                    </div>
                ) : (
                    <>
                        <CloudUpload className="w-12 h-12 text-slate-500 dark:text-slate-400 mx-auto mb-3" />
                        <p className="text-slate-700 dark:text-slate-300 font-medium">
                            Drag & drop your release artifacts here
                        </p>
                        <p className="text-sm text-slate-500 mt-1">
                            Upload <code className="text-xs bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded">latest.yml</code> and the corresponding installer files (.exe, .dmg, .zip)
                        </p>
                        <button
                            onClick={() => fileInputRef.current?.click()}
                            className="mt-4 px-5 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium inline-flex items-center gap-2"
                        >
                            <Upload className="w-4 h-4" /> Browse Files
                        </button>
                    </>
                )}

                <input
                    ref={fileInputRef}
                    type="file"
                    multiple
                    className="hidden"
                    onChange={e => e.target.files && handleUpload(e.target.files)}
                    accept=".yml,.yaml,.exe,.dmg,.zip,.blockmap,.AppImage,.deb,.rpm,.nupkg"
                />
            </div>

            {/* Help Text */}
            <div className="bg-slate-50 dark:bg-white dark:bg-slate-900/50 rounded-xl border border-slate-200 dark:border-slate-800 p-5 text-sm text-slate-600 dark:text-slate-400">
                <h3 className="font-semibold text-slate-800 dark:text-slate-200 mb-2">How It Works</h3>
                <ol className="list-decimal list-inside space-y-1.5">
                    <li>Build a new version of the POS using <code className="text-xs bg-slate-200 dark:bg-slate-800 px-1 py-0.5 rounded">npm run build</code> + <code className="text-xs bg-slate-200 dark:bg-slate-800 px-1 py-0.5 rounded">electron-builder</code></li>
                    <li>Upload the generated <code className="text-xs bg-slate-200 dark:bg-slate-800 px-1 py-0.5 rounded">latest.yml</code> (or <code className="text-xs bg-slate-200 dark:bg-slate-800 px-1 py-0.5 rounded">latest-mac.yml</code>) manifest file</li>
                    <li>Upload the corresponding installer binary (.exe, .dmg, etc.)</li>
                    <li>All running POS instances will automatically detect, download, and prompt users to install</li>
                </ol>
            </div>
        </div>
    );
}
