import { getDb } from '../libs/db';
import {
    Status,
    TransactionCreateInput,
    TransactionHistoryData,
} from '../libs/types';

type TransactionRow = {
    id: number;
    date: string;
    amount: number;
    type: TransactionCreateInput['type'];
};

const typeStyleMap: Record<TransactionCreateInput['type'], Status> = {
    entrada: 'success',
    saida: 'error',
    poupado: 'warning',
};

export const TransactionHistoryRepository = {
    createTransaction: async (payload: TransactionCreateInput): Promise<void> => {
        const db = await getDb();
        await db.execute(
            'INSERT INTO transactions (amount, date, type) VALUES ($1, $2, $3)',
            [payload.amount, payload.date, payload.type],
        );
    },
    getTransactionByQuantity: async (
        quantity: number,
    ): Promise<TransactionHistoryData[]> => {
        const db = await getDb();
        const rows = await db.select<TransactionRow[]>(
            `SELECT id, date, amount, type
             FROM transactions
             ORDER BY date DESC, id DESC
             LIMIT $1`,
            [quantity],
        );

        return rows.map(row => ({
            ...row,
            style: typeStyleMap[row.type],
        }));
    },
    editTransaction: async (
        id: number,
        payload: TransactionCreateInput,
    ): Promise<void> => {
        const db = await getDb();
        await db.execute(
            'UPDATE transactions SET amount = $1, date = $2, type = $3 WHERE id = $4',
            [payload.amount, payload.date, payload.type, id],
        );
    },
    deleteTransaction: async (id: number): Promise<void> => {
        const db = await getDb();
        await db.execute('DELETE FROM transactions WHERE id = $1', [id]);
    },
};