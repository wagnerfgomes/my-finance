import { getDb } from '../libs/db';
import { WishListItem } from '../libs/types';

type WishListRow = {
    id: number;
    name: string;
    cost: number;
    is_checked: number;
    priority: 'baixa' | 'media' | 'alta' | null;
    target_date: string | null;
};

function mapRow(row: WishListRow): WishListItem {
    return {
        id: row.id,
        name: row.name,
        cost: row.cost,
        isChecked: row.is_checked === 1,
        priority: row.priority ?? undefined,
        targetDate: row.target_date ?? undefined,
    };
}

export const WishListRepository = {
    list: async (): Promise<WishListItem[]> => {
        const db = await getDb();
        const rows = await db.select<WishListRow[]>(
            `SELECT id, name, cost, is_checked, priority, target_date
             FROM items_interest
             ORDER BY is_checked ASC,
                      CASE priority
                          WHEN 'alta' THEN 1
                          WHEN 'media' THEN 2
                          WHEN 'baixa' THEN 3
                          ELSE 4
                      END,
                      id DESC`,
        );
        return rows.map(mapRow);
    },
    create: async (payload: Omit<WishListItem, 'id'>): Promise<void> => {
        const db = await getDb();
        await db.execute(
            `INSERT INTO items_interest (name, cost, is_checked, priority, target_date)
             VALUES ($1, $2, $3, $4, $5)`,
            [
                payload.name,
                payload.cost,
                payload.isChecked ? 1 : 0,
                payload.priority ?? null,
                payload.targetDate ?? null,
            ],
        );
    },
    edit: async (id: number, payload: Omit<WishListItem, 'id'>): Promise<void> => {
        const db = await getDb();
        await db.execute(
            `UPDATE items_interest
             SET name = $1,
                 cost = $2,
                 is_checked = $3,
                 priority = $4,
                 target_date = $5
             WHERE id = $6`,
            [
                payload.name,
                payload.cost,
                payload.isChecked ? 1 : 0,
                payload.priority ?? null,
                payload.targetDate ?? null,
                id,
            ],
        );
    },
    delete: async (id: number): Promise<void> => {
        const db = await getDb();
        await db.execute('DELETE FROM items_interest WHERE id = $1', [id]);
    },
    toggleChecked: async (id: number, checked: boolean): Promise<void> => {
        const db = await getDb();
        await db.execute(
            'UPDATE items_interest SET is_checked = $1 WHERE id = $2',
            [checked ? 1 : 0, id],
        );
    },
};
