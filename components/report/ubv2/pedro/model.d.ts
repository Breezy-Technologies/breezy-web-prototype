export type Row = { n: string; v: string; m: "c" | "k" | "a"; note?: string; how?: string; src?: string };
export type Rec = Record<string, any>;
export type Scenario = { key: string; index: number; label: string; group: string; data: any; envelope: any; rules: any; lot: any };
export function bzLive(spec: Rec, fix: (record: Rec, drawing: Rec) => void, site: { ring: number[][]; frontEdge: number; footprint: number[][] } | null): Scenario;
export function bzRow(name: string, value: string, mark?: "c" | "k" | "a", more?: { note?: string; how?: string; src?: string }): Row;
export function bzUse(name: string, ref: string, mine?: 1 | 0): any;
/** Every scenario, in order. */
export const n: Scenario[];
