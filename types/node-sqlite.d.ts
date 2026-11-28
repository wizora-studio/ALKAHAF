declare module "node:sqlite" {
  export type SQLInputValue = null | number | bigint | string | NodeJS.ArrayBufferView;

  export interface StatementSync {
    run(...params: SQLInputValue[]): { changes: number | bigint; lastInsertRowid: number | bigint };
    get<T = Record<string, unknown>>(...params: SQLInputValue[]): T | undefined;
    all<T = Record<string, unknown>>(...params: SQLInputValue[]): T[];
  }

  export class DatabaseSync {
    constructor(location: string, options?: { open?: boolean; readOnly?: boolean; enableForeignKeyConstraints?: boolean });
    exec(sql: string): void;
    prepare(sql: string): StatementSync;
    close(): void;
  }
}
