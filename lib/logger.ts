export interface RequestLog {
  id: string;
  method: string;
  path: string;
  status: number;
  ms: number;
  ip: string;
}

export function logRequest(entry: RequestLog): void {
  console.log(
    JSON.stringify({ ...entry, timestamp: new Date().toISOString() }),
  );
}
