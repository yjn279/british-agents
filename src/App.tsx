import { useMemo, useState } from 'react';

type EditionStatus = 'pending_approval' | 'approved' | 'rejected' | 'failed';

type EditionPreview = {
  editionId: string;
  status: EditionStatus;
  createdAt: string;
  frontPageImagePath: string;
  logs: string[];
};

export default function App() {
  const [targetDate, setTargetDate] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [edition, setEdition] = useState<EditionPreview | null>(null);

  const title = useMemo(() => {
    if (!edition) {
      return 'No draft yet';
    }
    return `${edition.editionId} (${edition.status})`;
  }, [edition]);

  const runDaily = async () => {
    setBusy(true);
    setError('');

    try {
      const response = await fetch('/api/edition/run-daily', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ targetDateJst: targetDate || undefined }),
      });

      if (response.status === 404) {
        setEdition(buildMockEdition());
        return;
      }

      if (!response.ok) {
        throw new Error(`run-daily failed: ${response.status}`);
      }

      const data = (await response.json()) as {
        editionDraft?: EditionPreview;
      };

      if (data.editionDraft) {
        setEdition(data.editionDraft);
      } else {
        setError('run-daily succeeded but no editionDraft in response');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'run-daily failed');
    } finally {
      setBusy(false);
    }
  };

  const updateStatus = async (nextStatus: 'approved' | 'rejected') => {
    if (!edition) {
      return;
    }

    setBusy(true);
    setError('');

    try {
      const endpoint = nextStatus === 'approved' ? 'approve' : 'reject';
      const response = await fetch(`/api/edition/${edition.editionId}/${endpoint}`, {
        method: 'POST',
      });

      if (!response.ok) {
        if (response.status === 404) {
          setEdition({
            ...edition,
            status: nextStatus,
          });
          return;
        }
        throw new Error(`${endpoint} failed: ${response.status}`);
      }

      setEdition({
        ...edition,
        status: nextStatus,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'status update failed');
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="mx-auto max-w-5xl px-6 py-8 text-slate-900">
      <header className="mb-8 space-y-2">
        <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-500">Project 007</p>
        <h1 className="font-serif text-4xl font-bold">Daily Frontpage Console</h1>
        <p className="max-w-3xl text-sm text-slate-600">
          Yahoo!ニュースRSS（個人開発用途）を収集し、下書き紙面を生成して承認フローに渡します。
        </p>
      </header>

      <section className="mb-8 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="mb-3 font-serif text-2xl">Run Daily Edition</h2>
        <div className="flex flex-wrap items-end gap-3">
          <label className="flex flex-col gap-1 text-sm">
            Target Date (JST, optional)
            <input
              className="rounded-md border border-slate-300 px-3 py-2"
              placeholder="YYYY-MM-DD"
              value={targetDate}
              onChange={(event) => setTargetDate(event.target.value)}
            />
          </label>
          <button
            type="button"
            className="rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white disabled:cursor-not-allowed disabled:opacity-50"
            onClick={runDaily}
            disabled={busy}
          >
            {busy ? 'Running...' : 'Generate Draft'}
          </button>
        </div>
        {error ? <p className="mt-3 text-sm text-red-700">{error}</p> : null}
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="mb-2 font-serif text-2xl">Approval Queue</h2>
        <p className="mb-4 text-sm text-slate-600">{title}</p>

        {edition ? (
          <div className="space-y-4">
            <p className="text-xs text-slate-500">Created: {new Date(edition.createdAt).toLocaleString()}</p>
            <div className="overflow-hidden rounded-lg border border-slate-200 bg-slate-50">
              <img className="w-full" src={edition.frontPageImagePath} alt="Frontpage preview" />
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                className="rounded-md bg-emerald-700 px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
                disabled={busy || edition.status !== 'pending_approval'}
                onClick={() => updateStatus('approved')}
              >
                Approve
              </button>
              <button
                type="button"
                className="rounded-md bg-rose-700 px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
                disabled={busy || edition.status !== 'pending_approval'}
                onClick={() => updateStatus('rejected')}
              >
                Reject
              </button>
            </div>
            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">Execution Logs</p>
              <ul className="list-disc space-y-1 pl-5 text-sm text-slate-700">
                {edition.logs.map((log) => (
                  <li key={log}>{log}</li>
                ))}
              </ul>
            </div>
          </div>
        ) : (
          <p className="text-sm text-slate-600">No draft generated yet.</p>
        )}
      </section>
    </main>
  );
}

function buildMockEdition(): EditionPreview {
  return {
    editionId: `mock-${Date.now()}`,
    status: 'pending_approval',
    createdAt: new Date().toISOString(),
    frontPageImagePath:
      'data:image/svg+xml;charset=utf-8,%3Csvg xmlns%3D%22http%3A//www.w3.org/2000/svg%22 width%3D%221200%22 height%3D%22720%22%3E%3Crect width%3D%221200%22 height%3D%22720%22 fill%3D%22%23f9f4e8%22/%3E%3Ctext x%3D%22600%22 y%3D%22180%22 text-anchor%3D%22middle%22 font-size%3D%2262%22 font-family%3D%22Georgia%22%3EProject 007%3C/text%3E%3Ctext x%3D%22600%22 y%3D%22280%22 text-anchor%3D%22middle%22 font-size%3D%2238%22 font-family%3D%22Georgia%22%3EDraft Preview (Mock)%3C/text%3E%3Ctext x%3D%22600%22 y%3D%22370%22 text-anchor%3D%22middle%22 font-size%3D%2224%22 font-family%3D%22Georgia%22%3EAPI routes are not wired yet in this UI fallback.%3C/text%3E%3C/svg%3E',
    logs: [
      'mock mode: /api/edition/run-daily returned 404',
      'generated local preview to keep review flow testable',
    ],
  };
}
