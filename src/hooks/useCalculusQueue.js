import { useEffect, useRef, useState } from 'react';

// Una tarea en curso y una solicitud pendiente por tipo durante un arrastre.
export function useCalculusQueue() {
  const queue = useRef(null);
  useEffect(() => {
    let worker;
    let running;
    const pending = new Map();
    function dispatch() {
      if (running || !pending.size) return;
      const [kind, job] = pending.entries().next().value;
      pending.delete(kind);
      running = job;
      try {
        worker ??= new Worker(new URL('../math/calculus.worker.js', import.meta.url), { type: 'module' });
        worker.onmessage = ({ data }) => finish(data);
        worker.onerror = worker.onmessageerror = () => {
          worker.terminate();
          worker = null;
          finish({ error: 'No se pudo ejecutar el motor de cálculo.' });
        };
        worker.postMessage({ kind, config: job.config });
      } catch (error) {
        finish({ error: error.message });
      }
    }
    function finish(result) {
      running.receive(result);
      running = null;
      dispatch();
    }
    queue.current = (kind, job) => {
      pending.set(kind, job);
      dispatch();
      return () => {
        if (pending.get(kind) === job) pending.delete(kind);
      };
    };
    return () => {
      worker?.terminate();
      pending.clear();
      queue.current = null;
    };
  }, []);
  return queue;
}

export function useCalculation(queue, kind, config) {
  const [result, setResult] = useState(null);
  useEffect(() => {
    if (!config) return;
    let active = true;
    const cancel = queue.current(kind, { config, receive(data) {
      if (active) setResult({ config, ...data });
    } });
    return () => {
      active = false;
      cancel();
    };
  }, [queue, kind, config]);
  return result && result.config === config ? result : {};
}
