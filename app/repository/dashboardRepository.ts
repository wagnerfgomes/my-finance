import { getDb } from '../libs/db';
import { DashboardLineChartData, TransactionHistoryData, WishListItem } from '../libs/types';

export type TransactionSummary = {
    total_entrada: number;
    total_saida: number;
    total_poupado: number;
};

export type ItemsInterestRow = {
    id: number;
    name: string;
    cost: number;
    is_checked: number;
    priority: 'alta' | 'media' | 'baixa';
    target_date: string | null;
};

const TransactionRepository = {
    getSummaryByInterval: async (
        from: string,
        to: string,
    ): Promise<TransactionSummary> => {
        const db = await getDb();
        const result = await db.select<TransactionSummary[]>(
            `SELECT
                SUM(CASE WHEN type = 'entrada' THEN amount ELSE 0 END) AS total_entrada,
                SUM(CASE WHEN type = 'saida'   THEN amount ELSE 0 END) AS total_saida,
                SUM(CASE WHEN type = 'poupado' THEN amount ELSE 0 END) AS total_poupado
             FROM transactions
             WHERE date BETWEEN $1 AND $2`,
            [from, to],
        );
        return result[0];
    },
    getChartDataByInterval: async (
        from: string,
        to: string,
    ): Promise<DashboardLineChartData[]> => {
        const db = await getDb();
        return await db.select<DashboardLineChartData[]>(
            `SELECT
            date,
            SUM(CASE WHEN type = 'entrada' THEN amount ELSE 0 END) AS entrada,
            SUM(CASE WHEN type = 'saida'   THEN amount ELSE 0 END) AS gastos,
            SUM(CASE WHEN type = 'poupado' THEN amount ELSE 0 END) AS poupado
         FROM transactions
         WHERE date BETWEEN $1 AND $2
         GROUP BY date
         ORDER BY date ASC`,
            [from, to],
        );
    },
    getAll: async (): Promise<TransactionHistoryData[]> => {
        const db = await getDb();
        const rows = await db.select<Omit<TransactionHistoryData, 'style'>[]>(
            `SELECT * FROM transactions ORDER BY date DESC`
        );
        return rows.map(row => ({
            ...row,
            style: row.type === 'entrada' ? 'success'
                 : row.type === 'saida'   ? 'error'
                 : 'warning',
        }));
    },

    getByInterval: async (from: string, to: string): Promise<TransactionHistoryData[]> => {
        const db = await getDb();
        const rows = await db.select<Omit<TransactionHistoryData, 'style'>[]>(
            `SELECT * FROM transactions WHERE date BETWEEN $1 AND $2 ORDER BY date DESC`,
            [from, to]
        );
        return rows.map(row => ({
            ...row,
            style: row.type === 'entrada' ? 'success'
                 : row.type === 'saida'   ? 'error'
                 : 'warning',
        }));
    },
    getAllWishList: async (): Promise<WishListItem[]> => {
        const db = await getDb();
        const rows = await db.select<ItemsInterestRow[]>(
            `SELECT * FROM items_interest ORDER BY id DESC`,
        );
        return rows.map(row => ({
            id:         row.id,
            name:       row.name,
            cost:       row.cost,
            isChecked:  row.is_checked === 1,
            priority:   row.priority as WishListItem['priority'],
            targetDate: row.target_date ?? undefined,
        }));
    },

};

export default TransactionRepository;
