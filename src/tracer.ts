// Optional Datadog tracer initialization.
// Enabled only when DD_TRACE_ENABLED=true and dd-trace is available.
type Tracer = {
  init?: (config?: Record<string, unknown>) => void;
  startSpan?: (name: string, options?: Record<string, unknown>) => { finish: () => void };
};

let tracer: Tracer = {
  startSpan: () => ({ finish: () => {} })
};

const ddEnabled = process.env.DD_TRACE_ENABLED === 'true';
if (ddEnabled) {
  try {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const dd: Tracer & { init: (cfg?: Record<string, unknown>) => void } = require('dd-trace');
    dd.init({
      service: process.env.DD_SERVICE || 'k6-script-validator',
      version: process.env.DD_VERSION || '1.0.0',
      env: process.env.DD_ENV || 'shared',
      logInjection: true,
      runtimeMetrics: true,
      profiling: process.env.DD_PROFILING_ENABLED === 'true',
      appsec: process.env.DD_APPSEC_ENABLED === 'true'
    });
    tracer = dd;
  } catch {
    // dd-trace not installed; proceed without tracing
  }
}

export default tracer;
