'use client';

import { useEffect, useState, useSyncExternalStore } from 'react';
import { ArrowDown, ArrowUp, Box, Braces, Database, FileJson, Github, Zap } from 'lucide-react';
import Puppet from './Puppet';
import styles from './request.module.css';

const cold = [
  { node: 'client', action: 'GET /api/incidents', line: 'React asks for the incident list.' },
  { node: 'edge', action: 'FORWARD /api', line: 'Nginx forwards it to Express.' },
  { node: 'api', action: 'GET /incidents', line: 'Node runs the Express handler.' },
  { node: 'cache', action: 'CACHE MISS', line: 'Empty cache. Off to Mongo.' },
  { node: 'db', action: 'FIND → 1 DOCUMENT', line: 'Mongo returns the incident.' },
  { node: 'cache', action: 'SET incidents · TTL', line: 'Redis keeps a copy.' },
  { node: 'client', action: '200 OK · 1 INCIDENT', line: 'There it is. Click again.' },
] as const;

const warm = [
  ...cold.slice(0, 3),
  { node: 'cache', action: 'CACHE HIT', line: 'Cache hit. Mongo gets a break.' },
  { node: 'client', action: '200 OK · FROM CACHE', line: 'Same result. One less stop.' },
] as const;

const shipping = [
  { node: 'checks', action: 'RUNNING CHECKS', line: 'GitHub Actions runs the checks.' },
  { node: 'image', action: 'BUILD DOCKER IMAGE', line: 'Docker packs the API and runtime.' },
  { node: 'edge', action: 'FORWARD TO NEW API', line: 'Nginx routes to the new container.' },
] as const;

const motionPreference = '(prefers-reduced-motion: reduce)';
function subscribe(listener: () => void) {
  const media = matchMedia(motionPreference);
  media.addEventListener('change', listener);
  return () => media.removeEventListener('change', listener);
}

export default function RequestScene() {
  const [run, setRun] = useState<{ kind: 'cold' | 'warm' | 'ship'; step: number } | null>(null);
  const [cached, setCached] = useState(false);
  const [result, setResult] = useState(false);
  const reduced = useSyncExternalStore(subscribe, () => matchMedia(motionPreference).matches, () => false);
  const sequence = run?.kind === 'ship' ? shipping : run?.kind === 'warm' ? warm : cold;
  const event = run ? sequence[run.step] : null;
  const complete = run !== null && run.step === sequence.length - 1;
  const busy = run !== null && !complete;
  const beatMs = event ? Math.max(1750, 500 + 300 * event.line.split(' ').length) : 0;

  useEffect(() => {
    if (!busy) return;
    const timer = window.setTimeout(() => {
      if (run?.kind === 'cold' && run.step === 4) setCached(true);
      if (run?.kind !== 'ship' && run?.step === sequence.length - 2) setResult(true);
      setRun(current => current && { ...current, step: current.step + 1 });
    }, beatMs);
    return () => window.clearTimeout(timer);
  }, [beatMs, busy, run, sequence.length]);

  const transferring = event?.node === 'db' || event?.action === 'SET incidents · TTL' || event?.action === 'CACHE HIT';
  const transferLabel = event?.node === 'db' ? 'Mongo → API' : event?.action === 'CACHE HIT' ? 'Redis → API' : 'API → Redis';

  function request() {
    setResult(false);
    setRun({ kind: cached ? 'warm' : 'cold', step: 0 });
  }

  return <section className={styles.stage} data-event={event?.node} data-action={event?.action}>
    <div className={styles.cast}>
      <div className={styles.puppet} data-speaking={busy}>
        <Puppet mood={event?.node === 'db' ? 'skeptical' : event?.action === 'CACHE HIT' ? 'proud' : 'focused'} speaking={busy && !reduced} reduce={reduced} followCursor={false}/>
      </div>
      <p className={styles.speech} role="status">{event?.line ?? "I'll show you what happens after a click."}</p>
    </div>

    <div className={styles.workbench}>
      <div className={styles.browser}>
        <div className={styles.chrome}><span>React · Next.js</span><code>incidents</code></div>
        <div className={styles.browserBody}>
          <div className={styles.result} data-result={result}>
            {result ? <><span className={styles.dot}/> <strong>API recovered</strong></> : <span>{busy && run?.kind !== 'ship' ? 'Fetching incidents…' : 'Incident dashboard'}</span>}
          </div>
          <button type="button" className={styles.request} onClick={request} disabled={busy}>
            {cached ? 'Request again' : 'Load incidents'}
          </button>
        </div>
      </div>

      <div className={styles.connect} aria-hidden="true">
        <ArrowDown/><span/><ArrowUp/>
      </div>
      <div className={styles.layers}>
        <div className={styles.node} data-node="edge">
          <span className={styles.led}/><strong>Nginx</strong><small>Reverse proxy</small>
        </div>
        <div className={styles.node} data-node="api">
          <Braces/><strong>Node · Express</strong><small>API</small>
        </div>
        <div className={styles.dataRow}>
          <div className={styles.node} data-node="cache">
            <Zap/><strong>Redis</strong><small>{cached ? 'Warm cache' : 'Empty cache'}</small>
          </div>
          <div className={styles.node} data-node="db">
            <Database/><strong>MongoDB</strong><small>History</small>
          </div>
        </div>
      </div>
      <div className={styles.readout} aria-hidden="true">
        <span>›</span><code>{event?.action ?? 'AWAITING REQUEST'}</code>
        {transferring && <span key={event.action} className={styles.transfer}><FileJson/>{transferLabel}</span>}
      </div>

      <div className={styles.delivery}>
        <span data-node="checks"><Github/> GitHub Actions</span><span aria-hidden="true">→</span>
        <span data-node="image"><Box/> Docker</span>
        <button type="button" onClick={() => setRun({ kind:'ship',step:0 })} disabled={busy}>Simulate deploy</button>
      </div>
    </div>
  </section>;
}
