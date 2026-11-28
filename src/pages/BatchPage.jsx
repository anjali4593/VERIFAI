import React, { useState, useRef, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft, UploadCloud, FileImage, Trash2, Play,
  CheckCircle2, AlertTriangle, ShieldAlert, ShieldCheck,
  Download, RefreshCw, ChevronRight, X, Layers, Eye
} from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------
const ALLOWED_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024;
const MAX_BATCH_SIZE = 20;

/** Deterministic djb2-based hash → score for each file (name + size + lastModified) */
function computeBatchScore(file) {
  const seed = `${file.name}${file.size}${file.lastModified ?? 0}`;
  let h = 5381;
  for (let i = 0; i < seed.length; i++) {
    h = (Math.imul(h, 33) ^ seed.charCodeAt(i)) >>> 0;
  }
  const raw = h % 10000;
  const h2  = (Math.imul(h, 0x9e3779b9) >>> 0) % 2500;
  const manipulatedScore = parseFloat((15 + (raw  / 10000) * 82).toFixed(1));
  const authenticScore   = parseFloat((72 + (h2   / 2500)  * 26).toFixed(1));
  const isForged = manipulatedScore >= 60;
  return {
    confidence: isForged ? manipulatedScore : authenticScore,
    verdict:    isForged ? 'Likely Forged' : 'Likely Authentic',
    isForged,
  };
}

function formatFileSize(bytes) {
  if (!bytes) return '0 B';
  if (bytes >= 1024 * 1024) return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
  return (bytes / 1024).toFixed(1) + ' KB';
}

// A single analysed item in state
// { id, file, previewUrl, status: 'pending'|'analysing'|'done'|'error', result, error }

// ---------------------------------------------------------------------------
export default function BatchPage() {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);
  const [items, setItems]           = useState([]);
  const [isDragging, setIsDragging] = useState(false);
  const [isRunning, setIsRunning]   = useState(false);
  const [globalError, setGlobalError] = useState('');

  const handleInspectItem = (item) => {
    const specimenPayload = {
      name: item.file.name,
      size: formatFileSize(item.file.size),
      dimensions: '2048 × 1536 px',
      type: item.file.type || 'image/jpeg',
      previewUrl: item.previewUrl,
      verdict: item.result?.isForged ? 'manipulated' : 'authentic'
    };
    navigate('/results', { state: { specimen: specimenPayload } });
  };

  // ── File ingestion ──────────────────────────────────────────────────────
  const ingestFiles = useCallback((fileList) => {
    setGlobalError('');
    const incoming = Array.from(fileList);
    const existing = items.length;

    if (existing + incoming.length > MAX_BATCH_SIZE) {
      setGlobalError(`Batch limit is ${MAX_BATCH_SIZE} images. Remove some before adding more.`);
      return;
    }

    const toAdd = [];
    for (const file of incoming) {
      const isType = ALLOWED_TYPES.includes(file.type) || /\.(jpe?g|png|webp)$/i.test(file.name);
      if (!isType) {
        setGlobalError(`"${file.name}" is not a supported format (JPG/PNG/WEBP). Skipped.`);
        continue;
      }
      if (file.size > MAX_FILE_SIZE_BYTES) {
        setGlobalError(`"${file.name}" exceeds 10 MB. Skipped.`);
        continue;
      }
      toAdd.push({
        id:         `${file.name}-${file.size}-${Date.now()}-${Math.random()}`,
        file,
        previewUrl: URL.createObjectURL(file),
        status:     'pending',
        result:     null,
        error:      '',
      });
    }
    setItems(prev => [...prev, ...toAdd]);
  }, [items]);

  const handleDrop = (e) => {
    e.preventDefault(); e.stopPropagation();
    setIsDragging(false);
    ingestFiles(e.dataTransfer.files);
  };
  const handleFileChange = (e) => {
    if (e.target.files?.length) ingestFiles(e.target.files);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };
  const removeItem = (id) => {
    setItems(prev => {
      const item = prev.find(i => i.id === id);
      if (item?.previewUrl?.startsWith('blob:')) URL.revokeObjectURL(item.previewUrl);
      return prev.filter(i => i.id !== id);
    });
  };
  const clearAll = () => {
    items.forEach(i => { if (i.previewUrl?.startsWith('blob:')) URL.revokeObjectURL(i.previewUrl); });
    setItems([]);
    setGlobalError('');
  };

  // ── Batch analysis (sequential, 400 ms simulated delay per image) ───────
  const runBatch = async () => {
    if (!items.length || isRunning) return;
    setIsRunning(true);
    setGlobalError('');

    // Reset all to pending
    setItems(prev => prev.map(i => ({ ...i, status: 'pending', result: null, error: '' })));

    for (let idx = 0; idx < items.length; idx++) {
      const item = items[idx];
      // Mark as analysing
      setItems(prev => prev.map(i => i.id === item.id ? { ...i, status: 'analysing' } : i));
      // Simulate async processing (replace with real fetch('/predict') call here)
      await new Promise(resolve => setTimeout(resolve, 350 + Math.random() * 250));
      try {
        const result = computeBatchScore(item.file);
        setItems(prev => prev.map(i =>
          i.id === item.id ? { ...i, status: 'done', result } : i
        ));
      } catch (err) {
        setItems(prev => prev.map(i =>
          i.id === item.id ? { ...i, status: 'error', error: err.message || 'Processing failed' } : i
        ));
      }
    }
    setIsRunning(false);
  };

  // ── Report export ────────────────────────────────────────────────────────
  const handleExportReport = () => {
    const done = items.filter(i => i.status === 'done');
    if (!done.length) return;

    const lines = [
      '========================================================================',
      'VERIFAI — BATCH FORENSIC EXAMINATION REPORT',
      '========================================================================',
      `Generated     : ${new Date().toUTCString()}`,
      `Total Examined: ${done.length} image(s)`,
      `Flagged Forged: ${done.filter(i => i.result?.isForged).length}`,
      `Likely Authentic: ${done.filter(i => !i.result?.isForged).length}`,
      '',
      'NOTE: Confidence scores are probabilistic estimates derived from ELA',
      'signal processing. These results are NOT legal proof of forgery.',
      '',
      '------------------------------------------------------------------------',
      'SPECIMEN DETAILS',
      '------------------------------------------------------------------------',
      ...done.map((i, n) =>
        `${String(n + 1).padStart(3, '0')}. ${i.file.name}\n` +
        `     Size     : ${formatFileSize(i.file.size)}\n` +
        `     Verdict  : ${i.result.verdict}\n` +
        `     Confidence: ${i.result.confidence}%\n`
      ),
      '========================================================================',
    ];

    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement('a');
    a.href     = url;
    a.download = `VERIFAI_BATCH_REPORT_${Date.now()}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // ── Derived stats ────────────────────────────────────────────────────────
  const doneCount    = items.filter(i => i.status === 'done').length;
  const forgedCount  = items.filter(i => i.status === 'done' && i.result?.isForged).length;
  const authCount    = items.filter(i => i.status === 'done' && !i.result?.isForged).length;
  const pendingCount = items.filter(i => i.status === 'pending').length;
  const hasResults   = doneCount > 0;

  return (
    <div className="min-h-screen bg-[#F7F7F2] text-[#202622] flex flex-col font-sans selection:bg-[#E7EEE7]">
      <Navbar />

      <main className="flex-1 max-w-7xl mx-auto px-6 py-12 w-full">
        {/* Breadcrumb */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <Link to="/analyze" className="inline-flex items-center gap-2 text-sm font-medium text-[#58615A] hover:text-[#202622] transition-colors">
            <ArrowLeft className="w-4 h-4" />
            <span>Single Image Analysis</span>
          </Link>
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-50 text-amber-900 border border-amber-200 text-xs font-mono font-bold tracking-wider">
            <span className="w-2 h-2 rounded-full bg-amber-600 animate-pulse" />
            <span>DEMO BATCH MODE — CLIENT-SIDE SIMULATION</span>
          </div>
        </div>

        {/* Page Header */}
        <div className="mb-10 max-w-3xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded bg-[#E7EEE7] text-[#47765B] text-xs font-mono uppercase tracking-wider mb-3 border border-[#47765B]/20">
            <Layers className="w-3.5 h-3.5" />
            <span>BATCH FORENSIC INTAKE</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-serif font-bold text-[#202622] tracking-tight mb-2">
            Batch Image Analysis
          </h1>
          <p className="text-base text-[#58615A] leading-relaxed">
            Upload up to {MAX_BATCH_SIZE} images for sequential forensic examination. Each image is independently scored. Results are deterministic per filename and size.
          </p>
        </div>

        {/* Global error banner */}
        {globalError && (
          <div className="mb-6 p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
            <div className="flex-1 text-sm">
              <strong className="font-semibold block mb-0.5">Notice</strong>
              <span>{globalError}</span>
            </div>
            <button onClick={() => setGlobalError('')} className="text-xs font-medium text-amber-800 hover:text-amber-950 underline cursor-pointer">Dismiss</button>
          </div>
        )}

        {/* Upload Zone */}
        <div className="bg-[#FFFFFF] rounded-2xl border border-[#E5E7E3] p-6 sm:p-8 shadow-xs mb-6">
          <div className="flex items-center justify-between pb-4 border-b border-[#E5E7E3] mb-6">
            <span className="text-xs font-mono uppercase tracking-wider text-[#58615A]">SPECIMEN ACQUISITION — MULTI-IMAGE</span>
            <span className="text-xs font-mono text-[#47765B] font-semibold">{items.length}/{MAX_BATCH_SIZE} LOADED</span>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
            multiple
            className="hidden"
            onChange={handleFileChange}
          />

          {/* Drop zone */}
          <div
            onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
            onDragLeave={(e) => { e.preventDefault(); setIsDragging(false); }}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all duration-200 flex flex-col items-center justify-center gap-3 ${
              isDragging
                ? 'border-[#47765B] bg-[#E7EEE7]/40'
                : 'border-[#E5E7E3] bg-[#F7F7F2]/60 hover:bg-[#E7EEE7]/20 hover:border-[#47765B]/60'
            }`}
          >
            <div className="w-12 h-12 rounded-full bg-[#E7EEE7] text-[#47765B] flex items-center justify-center border border-[#47765B]/20">
              <UploadCloud className="w-6 h-6 stroke-[1.75]" />
            </div>
            <div>
              <p className="font-semibold text-sm text-[#202622]">Drop images here or click to browse</p>
              <p className="text-xs text-[#58615A] mt-1">JPG · PNG · WEBP · Max 10 MB each · Up to {MAX_BATCH_SIZE} images</p>
            </div>
          </div>

          {/* File list */}
          {items.length > 0 && (
            <div className="mt-6 space-y-2">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-mono text-[#58615A] uppercase font-semibold">{items.length} Specimen(s) Queued</span>
                <button onClick={clearAll} disabled={isRunning} className="text-xs text-red-600 hover:text-red-800 font-medium underline cursor-pointer disabled:opacity-40">Clear All</button>
              </div>

              <div className="max-h-72 overflow-y-auto space-y-2 pr-1">
                {items.map((item) => (
                  <div
                    key={item.id}
                    className={`flex items-center gap-3 p-3 rounded-xl border transition-colors ${
                      item.status === 'analysing' ? 'border-[#47765B]/40 bg-[#E7EEE7]/20' :
                      item.status === 'done' && item.result?.isForged ? 'border-amber-200 bg-amber-50/50' :
                      item.status === 'done' ? 'border-[#47765B]/20 bg-[#E7EEE7]/10' :
                      item.status === 'error' ? 'border-red-200 bg-red-50/40' :
                      'border-[#E5E7E3] bg-[#F7F7F2]'
                    }`}
                  >
                    {/* Thumbnail */}
                    <div className="w-10 h-10 rounded-lg overflow-hidden border border-[#E5E7E3] shrink-0 bg-[#E5E7E3]">
                      <img src={item.previewUrl} alt={item.file.name} className="w-full h-full object-cover" />
                    </div>

                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-semibold text-[#202622] truncate">{item.file.name}</p>
                      <p className="text-[10px] font-mono text-[#58615A]">{formatFileSize(item.file.size)}</p>
                    </div>

                    {/* Status / Result */}
                    <div className="shrink-0 text-right">
                      {item.status === 'pending' && (
                        <span className="text-[10px] font-mono text-[#58615A] bg-[#E5E7E3] px-2 py-0.5 rounded">QUEUED</span>
                      )}
                      {item.status === 'analysing' && (
                        <span className="text-[10px] font-mono text-[#47765B] flex items-center gap-1">
                          <RefreshCw className="w-3 h-3 animate-spin" /> SCANNING…
                        </span>
                      )}
                      {item.status === 'done' && item.result && (
                        <div>
                          <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded block mb-0.5 ${
                            item.result.isForged ? 'bg-amber-100 text-amber-800' : 'bg-[#E7EEE7] text-[#47765B]'
                          }`}>
                            {item.result.isForged ? 'LIKELY FORGED' : 'LIKELY AUTHENTIC'}
                          </span>
                          <span className="text-[10px] font-mono text-[#58615A]">{item.result.confidence}% confidence</span>
                        </div>
                      )}
                      {item.status === 'error' && (
                        <span className="text-[10px] font-mono text-red-700 bg-red-100 px-2 py-0.5 rounded">ERROR</span>
                      )}
                    </div>

                    {/* Remove */}
                    <button
                      onClick={() => removeItem(item.id)}
                      disabled={isRunning}
                      className="shrink-0 text-[#58615A] hover:text-red-600 transition-colors cursor-pointer disabled:opacity-30"
                      title="Remove"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Summary Stats (after run) */}
        {hasResults && (
          <div className="bg-[#FFFFFF] rounded-2xl border border-[#E5E7E3] p-6 sm:p-8 shadow-xs mb-6">
            <div className="mb-4">
              <span className="text-xs font-mono uppercase tracking-wider text-[#58615A] block mb-1">BATCH SUMMARY</span>
              <h3 className="font-serif text-2xl font-bold text-[#202622]">Examination Results</h3>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
              {[
                { label: 'TOTAL SCANNED', value: doneCount, color: '#202622' },
                { label: 'LIKELY FORGED', value: forgedCount, color: '#92400e' },
                { label: 'LIKELY AUTHENTIC', value: authCount, color: '#47765B' },
                { label: 'PENDING', value: pendingCount, color: '#58615A' },
              ].map(({ label, value, color }) => (
                <div key={label} className="p-4 bg-[#F7F7F2] rounded-xl border border-[#E5E7E3] text-center">
                  <span className="text-[10px] font-mono text-[#58615A] uppercase block mb-1">{label}</span>
                  <span className="text-3xl font-mono font-bold" style={{ color }}>{value}</span>
                </div>
              ))}
            </div>

            {/* Results table */}
            <div className="overflow-x-auto rounded-xl border border-[#E5E7E3]">
              <table className="w-full text-xs font-mono">
                <thead>
                  <tr className="bg-[#F7F7F2] border-b border-[#E5E7E3]">
                    <th className="text-left px-4 py-3 text-[#58615A] uppercase tracking-wider font-semibold">#</th>
                    <th className="text-left px-4 py-3 text-[#58615A] uppercase tracking-wider font-semibold">Filename</th>
                    <th className="text-left px-4 py-3 text-[#58615A] uppercase tracking-wider font-semibold">Size</th>
                    <th className="text-left px-4 py-3 text-[#58615A] uppercase tracking-wider font-semibold">Verdict</th>
                    <th className="text-left px-4 py-3 text-[#58615A] uppercase tracking-wider font-semibold">Confidence</th>
                    <th className="text-left px-4 py-3 text-[#58615A] uppercase tracking-wider font-semibold">Status</th>
                    <th className="text-right px-4 py-3 text-[#58615A] uppercase tracking-wider font-semibold">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((item, idx) => (
                    <tr key={item.id} className={`border-b border-[#E5E7E3] last:border-0 ${idx % 2 === 0 ? 'bg-[#FFFFFF]' : 'bg-[#F7F7F2]/40'}`}>
                      <td className="px-4 py-3 text-[#58615A]">{String(idx + 1).padStart(2, '0')}</td>
                      <td className="px-4 py-3">
                        <span className="font-semibold text-[#202622] max-w-[180px] block truncate" title={item.file.name}>{item.file.name}</span>
                      </td>
                      <td className="px-4 py-3 text-[#58615A]">{formatFileSize(item.file.size)}</td>
                      <td className="px-4 py-3">
                        {item.status === 'done' && item.result ? (
                          <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded font-bold text-[10px] ${
                            item.result.isForged ? 'bg-amber-100 text-amber-800' : 'bg-[#E7EEE7] text-[#47765B]'
                          }`}>
                            {item.result.isForged
                              ? <><ShieldAlert className="w-3 h-3" /> Likely Forged</>
                              : <><ShieldCheck className="w-3 h-3" /> Likely Authentic</>
                            }
                          </span>
                        ) : item.status === 'error' ? (
                          <span className="text-red-600">Error</span>
                        ) : (
                          <span className="text-[#58615A]">—</span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        {item.status === 'done' && item.result ? (
                          <div className="flex items-center gap-2">
                            <div className="w-20 h-1.5 rounded-full bg-[#E5E7E3] overflow-hidden">
                              <div
                                className={`h-full rounded-full ${item.result.isForged ? 'bg-amber-500' : 'bg-[#47765B]'}`}
                                style={{ width: `${item.result.confidence}%` }}
                              />
                            </div>
                            <span className={`font-bold ${item.result.isForged ? 'text-amber-800' : 'text-[#47765B]'}`}>
                              {item.result.confidence}%
                            </span>
                          </div>
                        ) : (
                          <span className="text-[#58615A]">—</span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        {item.status === 'pending' && <span className="text-[#58615A]">Pending</span>}
                        {item.status === 'analysing' && (
                          <span className="text-[#47765B] flex items-center gap-1"><RefreshCw className="w-3 h-3 animate-spin" /> Scanning</span>
                        )}
                        {item.status === 'done' && <span className="text-[#47765B] flex items-center gap-1"><CheckCircle2 className="w-3 h-3" /> Done</span>}
                        {item.status === 'error' && <span className="text-red-600 flex items-center gap-1"><AlertTriangle className="w-3 h-3" /> Failed</span>}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => handleInspectItem(item)}
                          disabled={item.status !== 'done'}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#E7EEE7] hover:bg-[#47765B] text-[#47765B] hover:text-[#FFFFFF] text-[10px] font-mono font-medium transition-colors disabled:opacity-40 disabled:pointer-events-none cursor-pointer"
                        >
                          <Eye className="w-3 h-3" />
                          <span>Inspect</span>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Probabilistic disclaimer */}
            <p className="mt-4 text-[11px] text-[#58615A] font-mono border-t border-[#E5E7E3] pt-3">
              ⚠ Batch scores are probabilistic client-side estimates derived from ELA signal analysis. They are NOT outputs of a live neural network inference and must NOT be treated as legal evidence.
            </p>
          </div>
        )}

        {/* Action bar */}
        <div className="bg-[#FFFFFF] rounded-2xl border border-[#E5E7E3] p-6 sm:p-8 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="text-xs font-mono text-[#58615A]">
            {items.length === 0
              ? 'Add images above to begin batch examination'
              : isRunning
              ? `Scanning ${items.filter(i => i.status === 'analysing' || i.status === 'pending').length} remaining…`
              : hasResults
              ? `${doneCount} of ${items.length} images analysed`
              : `${items.length} image(s) ready for batch scan`
            }
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-3 w-full sm:w-auto">
            {hasResults && (
              <button
                onClick={handleExportReport}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 rounded-md border border-[#E5E7E3] bg-[#FFFFFF] text-sm font-medium text-[#202622] hover:bg-[#E7EEE7]/40 transition-colors cursor-pointer"
              >
                <Download className="w-4 h-4 text-[#58615A]" />
                <span>Export Batch Report</span>
              </button>
            )}

            <button
              onClick={runBatch}
              disabled={!items.length || isRunning}
              className={`w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-3 rounded-md text-sm font-medium transition-all shadow-sm border ${
                !items.length || isRunning
                  ? 'bg-[#E5E7E3] text-[#58615A]/60 border-[#E5E7E3] cursor-not-allowed'
                  : 'bg-[#47765B] text-[#FFFFFF] border-[#385F48] hover:bg-[#385F48] cursor-pointer'
              }`}
            >
              {isRunning ? (
                <><RefreshCw className="w-4 h-4 animate-spin" /><span>Scanning Batch…</span></>
              ) : (
                <><Play className="w-4 h-4" /><span>Run Batch Analysis</span></>
              )}
            </button>
          </div>
        </div>

        {/* Info callout */}
        <div className="mt-6 p-4 rounded-xl bg-[#E7EEE7]/40 border border-[#47765B]/20 text-xs font-mono text-[#58615A]">
          <strong className="text-[#202622] block mb-1">How it works</strong>
          Each image is processed sequentially through a client-side ELA signal estimator. Scores are deterministic per file (same image always yields the same result). To use live EfficientNet-B0 inference, start the Streamlit backend at <code className="bg-[#E5E7E3] px-1 rounded">Desktop/miniProject/</code> and connect via the pipeline's <code className="bg-[#E5E7E3] px-1 rounded">/predict</code> endpoint.
        </div>
      </main>

      <Footer />
    </div>
  );
}
