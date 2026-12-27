import React, { useState } from 'react';
import {
  Terminal,
  Activity,
  Code2,
  CheckCircle2,
  XCircle,
  Clock,
  Trash2,
  ChevronDown,
  ChevronUp,
  Sliders,
  ExternalLink,
  Copy,
  Check
} from 'lucide-react';
import { FetchLogEntry } from '../types/weather';

interface AsyncApiInspectorProps {
  logs: FetchLogEntry[];
  onClearLogs: () => void;
  simulatedDelay: number;
  onSetSimulatedDelay: (delay: number) => void;
  simulateFailure: boolean;
  onToggleSimulateFailure: () => void;
  isOpen: boolean;
  onToggleOpen: () => void;
}

export const AsyncApiInspector: React.FC<AsyncApiInspectorProps> = ({
  logs,
  onClearLogs,
  simulatedDelay,
  onSetSimulatedDelay,
  simulateFailure,
  onToggleSimulateFailure,
  isOpen,
  onToggleOpen
}) => {
  const [activeTab, setActiveTab] = useState<'logs' | 'code' | 'sandbox'>('logs');
  const [expandedLogId, setExpandedLogId] = useState<string | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);

  const sampleAsyncCode = `// 1. Asynchronous Fetch with async/await, AbortController & Validation
export async function fetchWeatherData(lat: number, lon: number, signal?: AbortSignal) {
  const url = \`https://api.open-meteo.com/v1/forecast?latitude=\${lat}&longitude=\${lon}&current=temperature_2m,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto\`;

  try {
    // Initiate non-blocking HTTP request
    const response = await fetch(url, {
      method: 'GET',
      headers: { 'Accept': 'application/json' },
      signal // Allows cancelling in-flight request on user typing
    });

    // Check HTTP status code
    if (!response.ok) {
      throw new Error(\`HTTP \${response.status}: \${response.statusText}\`);
    }

    // Parse JSON body asynchronously
    const data = await response.json();
    return data;
  } catch (err: any) {
    if (err.name === 'AbortError') {
      console.log('Fetch request was aborted by client');
    } else {
      console.error('Network or parsing error:', err.message);
    }
    throw err;
  }
}`;

  const copyCodeToClipboard = () => {
    navigator.clipboard.writeText(sampleAsyncCode);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  return (
    <div className="fixed bottom-0 left-0 right-0 z-40">
      {/* Drawer Header Toggle Button */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <button
          type="button"
          onClick={onToggleOpen}
          className="flex items-center gap-2 px-4 py-2 rounded-t-xl bg-slate-900 border-t border-x border-slate-700/80 text-xs font-medium text-slate-200 hover:text-white shadow-2xl backdrop-blur-md transition-all hover:bg-slate-850"
        >
          <Terminal className="w-3.5 h-3.5 text-sky-400" />
          <span>Fetch API & Async Inspector</span>
          <span className="font-mono text-[10px] px-1.5 py-0.2 rounded bg-slate-800 text-sky-400 border border-slate-700">
            {logs.length} calls
          </span>
          {isOpen ? <ChevronDown className="w-3.5 h-3.5 ml-1" /> : <ChevronUp className="w-3.5 h-3.5 ml-1" />}
        </button>
      </div>

      {/* Expanded Panel */}
      {isOpen && (
        <div className="bg-slate-950/95 border-t border-slate-800 shadow-2xl backdrop-blur-2xl max-h-[420px] h-[380px] flex flex-col">
          {/* Subheader / Tabs */}
          <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 py-2 border-b border-slate-800 flex items-center justify-between text-xs">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setActiveTab('logs')}
                className={`px-3 py-1.5 rounded-lg font-medium transition-colors ${
                  activeTab === 'logs'
                    ? 'bg-sky-500/20 text-sky-300 border border-sky-500/30'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
                }`}
              >
                <span className="flex items-center gap-1.5">
                  <Activity className="w-3.5 h-3.5" />
                  Live Network Stream ({logs.length})
                </span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('sandbox')}
                className={`px-3 py-1.5 rounded-lg font-medium transition-colors ${
                  activeTab === 'sandbox'
                    ? 'bg-sky-500/20 text-sky-300 border border-sky-500/30'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
                }`}
              >
                <span className="flex items-center gap-1.5">
                  <Sliders className="w-3.5 h-3.5" />
                  Latency & Fault Sandbox
                </span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('code')}
                className={`px-3 py-1.5 rounded-lg font-medium transition-colors ${
                  activeTab === 'code'
                    ? 'bg-sky-500/20 text-sky-300 border border-sky-500/30'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
                }`}
              >
                <span className="flex items-center gap-1.5">
                  <Code2 className="w-3.5 h-3.5" />
                  Async Code Implementation
                </span>
              </button>
            </div>

            {activeTab === 'logs' && logs.length > 0 && (
              <button
                type="button"
                onClick={onClearLogs}
                className="flex items-center gap-1 px-2.5 py-1 rounded bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-slate-200 transition-colors"
                title="Clear request history"
              >
                <Trash2 className="w-3 h-3" />
                <span>Clear</span>
              </button>
            )}
          </div>

          {/* Tab 1: Live Network Logs */}
          {activeTab === 'logs' && (
            <div className="flex-1 overflow-y-auto p-4 max-w-7xl mx-auto w-full space-y-2">
              {logs.length === 0 ? (
                <div className="text-center py-12 text-slate-500 text-xs">
                  <Activity className="w-8 h-8 mx-auto mb-2 opacity-40 text-slate-400" />
                  No fetch requests recorded yet. Search for a city or click &quot;My Location&quot; to inspect real-time network traffic.
                </div>
              ) : (
                logs.map((log) => {
                  const isExpanded = expandedLogId === log.id;
                  const isSuccess = log.state === 'success';
                  const isError = log.state === 'error';
                  const isPending = log.state === 'pending';

                  return (
                    <div
                      key={log.id}
                      className="rounded-xl border border-slate-800/80 bg-slate-900/60 overflow-hidden text-xs transition-colors hover:border-slate-700/80"
                    >
                      <button
                        type="button"
                        onClick={() => setExpandedLogId(isExpanded ? null : log.id)}
                        className="w-full text-left p-2.5 flex items-center justify-between gap-3"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          {isSuccess && <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />}
                          {isError && <XCircle className="w-4 h-4 text-rose-400 shrink-0" />}
                          {isPending && <Clock className="w-4 h-4 text-sky-400 animate-pulse shrink-0" />}

                          <span className="font-mono font-bold text-sky-400 uppercase text-[11px]">
                            {log.method}
                          </span>

                          <span className="font-mono text-slate-200 truncate max-w-md md:max-w-xl text-[11px]">
                            {log.url}
                          </span>
                        </div>

                        <div className="flex items-center gap-2.5 shrink-0 text-[11px] font-mono">
                          {log.status && (
                            <span
                              className={`px-1.5 py-0.5 rounded font-medium ${
                                log.status < 400
                                  ? 'bg-emerald-950/60 text-emerald-300 border border-emerald-800/50'
                                  : 'bg-rose-950/60 text-rose-300 border border-rose-800/50'
                              }`}
                            >
                              {log.status} {log.statusText}
                            </span>
                          )}

                          <span className="text-slate-400 flex items-center gap-1">
                            <Clock className="w-3 h-3 text-slate-500" />
                            {log.durationMs}ms
                          </span>

                          <span className="text-slate-500">{log.timestamp}</span>

                          {isExpanded ? (
                            <ChevronUp className="w-3.5 h-3.5 text-slate-400" />
                          ) : (
                            <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                          )}
                        </div>
                      </button>

                      {/* Expanded View */}
                      {isExpanded && (
                        <div className="p-3 bg-slate-950/80 border-t border-slate-800/80 font-mono text-[11px] space-y-2">
                          <div className="flex items-center justify-between text-slate-400">
                            <span>Request URL:</span>
                            <a
                              href={log.url}
                              target="_blank"
                              rel="noreferrer"
                              className="text-sky-400 hover:underline flex items-center gap-1"
                            >
                              Open in Browser <ExternalLink className="w-3 h-3" />
                            </a>
                          </div>
                          <div className="p-2 bg-slate-900 rounded border border-slate-800 text-slate-300 break-all select-all">
                            {log.url}
                          </div>

                          {log.error && (
                            <div>
                              <span className="text-rose-400 font-semibold">Error Message:</span>
                              <div className="mt-1 p-2 bg-rose-950/40 border border-rose-900/60 text-rose-300 rounded">
                                {log.error}
                              </div>
                            </div>
                          )}

                          {log.responsePayload && (
                            <div>
                              <span className="text-slate-400">Response Data Preview:</span>
                              <pre className="mt-1 p-2 bg-slate-900 rounded border border-slate-800 text-slate-300 overflow-x-auto max-h-36">
                                {JSON.stringify(log.responsePayload, null, 2)}
                              </pre>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          )}

          {/* Tab 2: Latency & Sandbox Controls */}
          {activeTab === 'sandbox' && (
            <div className="flex-1 overflow-y-auto p-4 max-w-7xl mx-auto w-full">
              <div className="max-w-2xl bg-slate-900/60 rounded-xl border border-slate-800 p-4 space-y-4 text-xs">
                <div>
                  <h3 className="font-semibold text-slate-100 text-sm">
                    Asynchronous API Testing Tools
                  </h3>
                  <p className="text-slate-400 mt-1">
                    Simulate real-world network fluctuations, high latency, or server failures to test loading skeletons, error banners, and user recovery.
                  </p>
                </div>

                {/* Simulated Delay */}
                <div className="space-y-2 pt-2 border-t border-slate-800">
                  <div className="flex items-center justify-between">
                    <label htmlFor="latency-slider" className="font-medium text-slate-200">
                      Artificial Latency Delay:
                    </label>
                    <span className="font-mono text-sky-400 font-bold">
                      {simulatedDelay === 0 ? 'None (Fastest)' : `${simulatedDelay} ms`}
                    </span>
                  </div>
                  <input
                    id="latency-slider"
                    type="range"
                    min="0"
                    max="3000"
                    step="250"
                    value={simulatedDelay}
                    onChange={(e) => onSetSimulatedDelay(Number(e.target.value))}
                    className="w-full accent-sky-500 cursor-pointer"
                  />
                  <div className="flex justify-between text-[10px] text-slate-500 font-mono">
                    <span>0 ms</span>
                    <span>1,000 ms</span>
                    <span>2,000 ms</span>
                    <span>3,000 ms</span>
                  </div>
                </div>

                {/* Fault Injection */}
                <div className="pt-2 border-t border-slate-800 flex items-center justify-between">
                  <div>
                    <span className="font-medium text-slate-200 block">Simulate Network Failure</span>
                    <span className="text-[11px] text-slate-400">
                      Forces the next fetch to throw an error to test the error state UI
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={onToggleSimulateFailure}
                    className={`px-3 py-1.5 rounded-lg font-medium transition-colors ${
                      simulateFailure
                        ? 'bg-rose-500 text-white'
                        : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                    }`}
                  >
                    {simulateFailure ? 'Failure Active' : 'Enable Failure'}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Tab 3: Code Architecture */}
          {activeTab === 'code' && (
            <div className="flex-1 overflow-y-auto p-4 max-w-7xl mx-auto w-full space-y-2">
              <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
                <span>Production Async Pattern used in this application:</span>
                <button
                  type="button"
                  onClick={copyCodeToClipboard}
                  className="flex items-center gap-1 text-sky-400 hover:text-sky-300 transition-colors"
                >
                  {copiedCode ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedCode ? 'Copied' : 'Copy Code'}</span>
                </button>
              </div>
              <pre className="p-3 bg-slate-900 rounded-xl border border-slate-800 font-mono text-[11px] text-sky-300/90 overflow-x-auto leading-relaxed">
                {sampleAsyncCode}
              </pre>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
