import { sleep } from 'n8n-workflow';

// Host sleep cancels its underlying timer when the signal is aborted.
export function schedule(callback: () => void, ms: number): AbortController {
  const timer = new AbortController();
  void sleep(ms, timer.signal).then(() => {
    if (!timer.signal.aborted) callback();
  }, () => {
    if (!timer.signal.aborted) callback();
  });
  return timer;
}
export function cancel(timer?: AbortController) { timer?.abort(); }
