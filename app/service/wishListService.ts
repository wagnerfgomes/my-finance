import { WishListItem } from '../libs/types';
import { WishListRepository } from '../repository/wishListRepository';

type WishListInput = Omit<WishListItem, 'id'> & {
    targetDate?: string | Date;
};

function normalizeDate(input?: string | Date): string | undefined {
    if (!input) return undefined;
    const date = input instanceof Date ? input : new Date(input);
    if (Number.isNaN(date.getTime())) {
        throw new Error('Data invalida');
    }
    return date.toISOString().split('T')[0];
}

function assertValidCost(cost: number): void {
    if (cost <= 0) {
        throw new Error('Custo deve ser maior que zero');
    }
}

export const WishListService = {
    list: async (): Promise<WishListItem[]> => {
        return await WishListRepository.list();
    },
    create: async (payload: WishListInput): Promise<void> => {
        assertValidCost(payload.cost);
        await WishListRepository.create({
            ...payload,
            targetDate: normalizeDate(payload.targetDate),
        });
    },
    edit: async (id: number, payload: WishListInput): Promise<void> => {
        assertValidCost(payload.cost);
        await WishListRepository.edit(id, {
            ...payload,
            targetDate: normalizeDate(payload.targetDate),
        });
    },
    delete: async (id: number): Promise<void> => {
        await WishListRepository.delete(id);
    },
    toggleChecked: async (id: number, checked: boolean): Promise<void> => {
        await WishListRepository.toggleChecked(id, checked);
    },
};
