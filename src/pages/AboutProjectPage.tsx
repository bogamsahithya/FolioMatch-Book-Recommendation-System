import { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Check, Copy, Download, FolderArchive } from 'lucide-react';
import { BOOKS_DATASET } from '../data/books';
import {
  PYTHON_PROJECT_FILES,
  downloadProjectZip,
  downloadSingleFile,
} from '../data/pythonProjectFiles';
import {
  TFIDF_MODEL,
  computePairwiseSimilarity,
  getTopTfidfTerms,
} from '../ml/recommendationEngine';

export function AboutProjectPage() {
  const [inspectBookId, setInspectBookId] = useState<number>(1);
  const [compareBookId, setCompareBookId] = useState<number>(3);
  const [selectedFilename, setSelectedFilename] = useState<string>('app.py');
  const [copied, setCopied] = useState<boolean>(false);

  const topTerms = useMemo(
    () => getTopTfidfTerms(inspectBookId, 8).map((t) => ({ term: t.term, weight: Number(t.weight.toFixed(3)) })),
    [inspectBookId]
  );

  const pairwise = useMemo(
    () => computePairwiseSimilarity(inspectBookId, compareBookId),
    [inspectBookId, compareBookId]
  );

  const activeFile = useMemo(
    () => PYTHON_PROJECT_FILES.find((f) => f.filename === selectedFilename) ?? PYTHON_PROJECT_FILES[0],
    [selectedFilename]
  );

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(activeFile.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="space-y-10">
      <header className="border-b border-neutral-200 pb-5">
        <h1 className="font-display text-3xl font-semibold text-[#111827]">
          About Project
        </h1>
        <p className="mt-1.5 max-w-3xl text-sm leading-relaxed text-[#4B5563]">
          FolioMatch is a beginner-friendly Content-Based Book Recommendation System powered by TF-IDF Vectorization and Cosine Similarity. Explore how the algorithm calculates similarity below, or download the complete Python & Streamlit project to run locally in VS Code.
        </p>
      </header>

      {/* How It Works: 4 concise editorial steps */}
      <section className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {[
          {
            num: '01.',
            title: 'Weighted Text Features',
            body: 'Each book combines Genre (3×), Author (2×), Title (2×), and Description (1×) so core themes and authorship carry balanced weight.',
          },
          {
            num: '02.',
            title: 'TF-IDF Vectorization',
            body: 'Common stop words are removed and rare, descriptive terms receive higher numerical weight across the entire 120-book catalog.',
          },
          {
            num: '03.',
            title: 'Cosine Similarity',
            body: 'Measures the angle between your preference vector and every unread book vector—values closer to 1.0 indicate tighter thematic match.',
          },
          {
            num: '04.',
            title: 'Reading History Loop',
            body: 'Marking books Read, Currently Reading, or Want to Read—and rating them 1 to 5 stars—shifts your profile vector immediately.',
          },
        ].map((step) => (
          <div key={step.num} className="rounded-lg border border-neutral-200 bg-white p-5">
            <p className="font-mono text-xs font-medium text-[#1E3A8A]">{step.num}</p>
            <h2 className="mt-2 font-display text-base font-semibold text-[#111827]">
              {step.title}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#4B5563]">{step.body}</p>
          </div>
        ))}
      </section>

      {/* Interactive TF-IDF & Cosine Similarity Inspector */}
      <section className="rounded-lg border border-neutral-200 bg-white p-6 space-y-6">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between border-b border-neutral-100 pb-4">
          <div>
            <h2 className="font-display text-xl font-semibold text-[#111827]">
              Live TF-IDF &amp; Cosine Similarity Inspector
            </h2>
            <p className="mt-0.5 text-sm text-[#6B7280]">
              Vocabulary size:{' '}
              <span className="font-mono tabular-nums text-[#111827]">
                {TFIDF_MODEL.vocabularySize.toLocaleString()}
              </span>{' '}
              unique weighted terms across {BOOKS_DATASET.length} books.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7 space-y-4">
            <div className="max-w-md">
              <label htmlFor="inspect-book-a" className="block text-xs font-medium text-[#6B7280]">
                Inspect TF-IDF term weights for
              </label>
              <select
                id="inspect-book-a"
                value={inspectBookId}
                onChange={(e) => setInspectBookId(Number(e.target.value))}
                className="mt-1.5 w-full rounded-md border border-neutral-300 bg-white px-3 py-2 text-sm text-[#111827] focus:border-[#1E3A8A] focus:outline-none"
              >
                {BOOKS_DATASET.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.title} — {b.author}
                  </option>
                ))}
              </select>
            </div>

            <div className="h-[260px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={topTerms} layout="vertical" margin={{ top: 4, right: 20, bottom: 4, left: 10 }}>
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#E5E7EB" />
                  <XAxis type="number" tick={{ fill: '#6B7280', fontSize: 11 }} axisLine={{ stroke: '#E5E7EB' }} tickLine={false} />
                  <YAxis type="category" dataKey="term" width={92} tick={{ fill: '#374151', fontSize: 12 }} axisLine={false} tickLine={false} />
                  <Tooltip
                    cursor={{ fill: '#F3F4F6' }}
                    contentStyle={{ borderRadius: '8px', border: '1px solid #E5E7EB', fontSize: '12px', boxShadow: 'none' }}
                  />
                  <Bar dataKey="weight" name="TF-IDF weight" fill="#1E3A8A" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-lg border border-neutral-200 bg-[#F8F9FA] p-5 lg:col-span-5">
            <div className="space-y-4">
              <div>
                <label htmlFor="inspect-book-b" className="block text-xs font-medium text-[#6B7280]">
                  Compare Cosine Similarity against
                </label>
                <select
                  id="inspect-book-b"
                  value={compareBookId}
                  onChange={(e) => setCompareBookId(Number(e.target.value))}
                  className="mt-1.5 w-full rounded-md border border-neutral-300 bg-white px-3 py-2 text-sm text-[#111827] focus:border-[#1E3A8A] focus:outline-none"
                >
                  {BOOKS_DATASET.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.title} — {b.author}
                    </option>
                  ))}
                </select>
              </div>

              <div className="pt-2">
                <p className="text-xs text-[#6B7280]">Raw Cosine Similarity Score</p>
                <p className="mt-1 font-mono text-3xl font-semibold text-[#1E3A8A] tabular-nums">
                  {pairwise.cosineScore.toFixed(4)}
                </p>
                <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-neutral-200">
                  <div
                    className="h-full bg-[#1E3A8A] transition-all duration-300"
                    style={{ width: `${Math.min(100, pairwise.percentage)}%` }}
                  />
                </div>
              </div>

              <div className="pt-2">
                <p className="text-xs font-medium text-[#6B7280]">Overlapping Keywords</p>
                <p className="mt-1 font-mono text-sm text-[#111827]">
                  {pairwise.sharedKeywords.length > 0
                    ? pairwise.sharedKeywords.join(' · ')
                    : 'No significant shared terms'}
                </p>
              </div>
            </div>

            <p className="mt-6 text-xs text-[#6B7280]">
              Formula: cos(A, B) = (A · B) / (‖A‖ × ‖B‖)
            </p>
          </div>
        </div>
      </section>

      {/* Downloadable Python & Streamlit Project Source */}
      <section className="rounded-lg border border-neutral-200 bg-white p-6 space-y-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-neutral-100 pb-4">
          <div>
            <h2 className="font-display text-xl font-semibold text-[#111827]">
              Python &amp; Streamlit Source Code
            </h2>
            <p className="mt-0.5 text-sm text-[#6B7280]">
              Run the exact same recommendation system locally in VS Code using Pandas, Scikit-learn, Plotly, and Streamlit.
            </p>
          </div>
          <button
            type="button"
            onClick={downloadProjectZip}
            className="inline-flex items-center gap-2 rounded-md bg-[#1E3A8A] px-4 py-2.5 text-sm font-medium text-white whitespace-nowrap shrink-0 hover:bg-[#1D4ED8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A8A] focus-visible:ring-offset-2"
          >
            <FolderArchive className="h-4 w-4" aria-hidden="true" />
            <span>Download Full Project (.zip)</span>
          </button>
        </div>

        {/* File selector tabs */}
        <div className="flex flex-wrap gap-1.5">
          {PYTHON_PROJECT_FILES.map((file) => {
            const active = file.filename === activeFile.filename;
            return (
              <button
                key={file.filename}
                type="button"
                onClick={() => {
                  setSelectedFilename(file.filename);
                  setCopied(false);
                }}
                className={`rounded-md px-3 py-1.5 font-mono text-xs font-medium whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A8A] ${
                  active
                    ? 'bg-[#111827] text-white'
                    : 'bg-neutral-100 text-[#374151] hover:bg-neutral-200/70'
                }`}
              >
                {file.filename}
              </button>
            );
          })}
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-[#4B5563]">{activeFile.description}</p>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 rounded-md border border-neutral-300 bg-white px-3 py-1.5 text-xs font-medium text-[#111827] hover:bg-neutral-50"
            >
              {copied ? <Check className="h-3.5 w-3.5 text-[#15803D]" /> : <Copy className="h-3.5 w-3.5" />}
              <span>{copied ? 'Copied' : 'Copy'}</span>
            </button>
            <button
              type="button"
              onClick={() => downloadSingleFile(activeFile)}
              className="inline-flex items-center gap-1.5 rounded-md border border-neutral-300 bg-white px-3 py-1.5 text-xs font-medium text-[#111827] hover:bg-neutral-50"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Download {activeFile.filename}</span>
            </button>
          </div>
        </div>

        <div className="overflow-auto rounded-lg border border-neutral-200 bg-[#0F172A] max-h-[420px]">
          <pre className="p-4 font-mono text-xs leading-relaxed text-slate-100">
            <code>{activeFile.content.slice(0, 28000)}{activeFile.content.length > 28000 ? '\n... (download file for complete content)' : ''}</code>
          </pre>
        </div>

        <div className="rounded-md border border-neutral-200 bg-[#F8F9FA] p-4 text-sm text-[#374151]">
          <p className="font-medium text-[#111827]">Run locally in VS Code terminal:</p>
          <code className="mt-1.5 block font-mono text-xs text-[#1E3A8A]">
            pip install -r requirements.txt &amp;&amp; streamlit run app.py
          </code>
        </div>
      </section>
    </div>
  );
}
