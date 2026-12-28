/** Offline read model v0.1.0, 2026-12-28. No dispatch or authorization logic. */
export type JobReceipt = {
  centerId: string;
  hostId: string;
  jobId: string;
  attempt: number;
  startedAt: string;
  endedAt: string;
  status: 'completed' | 'failed' | 'blocked';
  accepted: boolean;
};

export type JobSummary = {
  from: string; to: string; receipts: number; completed: number;
  failed: number; blocked: number; accepted: number;
  hostJobSeconds: number | null;
};

/** Caller MUST authorize center and obtain scoped receipts server-side beforehand.
 * This function checks scope as defense in depth, not as authorization.
 * Only complete receipts whose end is inside the window affect counts.
 * Time is clipped to the interval and overlapping attempts per host are unioned.
 * No receipt is NOT proof of zero work. Coverage, idle, energy and savings are unknown.
 */
export function summarizeJobs(centerId: string, from: string, to: string, input: readonly JobReceipt[]): JobSummary {
  const start = Date.parse(from), end = Date.parse(to);
  if (!centerId || !Number.isFinite(start) || !Number.isFinite(end) || end <= start) throw new Error('Invalid scope/window');
  const unique = new Map<string, JobReceipt>();
  for (const r of input) {
    if (r.centerId !== centerId) throw new Error('Cross-center receipt');
    if (!r.hostId || !r.jobId || !Number.isSafeInteger(r.attempt) || r.attempt < 1 ||
      !['completed','failed','blocked'].includes(r.status) || typeof r.accepted !== 'boolean' ||
      (r.accepted && r.status !== 'completed') || !Number.isFinite(Date.parse(r.startedAt)) ||
      !Number.isFinite(Date.parse(r.endedAt)) || Date.parse(r.endedAt) < Date.parse(r.startedAt)) throw new Error('Invalid receipt');
    const key = JSON.stringify([r.hostId,r.jobId,r.attempt]);
    const old = unique.get(key);
    if (old && (old.startedAt !== r.startedAt || old.endedAt !== r.endedAt || old.status !== r.status || old.accepted !== r.accepted)) throw new Error('Conflicting receipt');
    unique.set(key,r);
  }
  const rows = [...unique.values()];
  const completedInWindow = rows.filter(r => Date.parse(r.endedAt) >= start && Date.parse(r.endedAt) < end);
  const intervals = new Map<string, [number,number][]>();
  for (const r of rows) {
    if (r.status === 'blocked') continue;
    const a = Math.max(start,Date.parse(r.startedAt)), b = Math.min(end,Date.parse(r.endedAt));
    if (a >= b) continue;
    const list = intervals.get(r.hostId) ?? [];
    list.push([a,b]); intervals.set(r.hostId,list);
  }
  let ms = 0;
  for (const list of intervals.values()) {
    list.sort((a,b)=>a[0]-b[0]);
    let [a,b] = list[0];
    for (const [c,d] of list.slice(1)) { if(c<=b) b=Math.max(b,d); else {ms+=b-a; a=c; b=d;} }
    ms+=b-a;
  }
  return {from,to,receipts:completedInWindow.length,completed:completedInWindow.filter(r=>r.status==='completed').length,
    failed:completedInWindow.filter(r=>r.status==='failed').length,blocked:completedInWindow.filter(r=>r.status==='blocked').length,
    accepted:completedInWindow.filter(r=>r.accepted).length,hostJobSeconds:intervals.size?ms/1000:null};
}
