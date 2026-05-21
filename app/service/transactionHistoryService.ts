import { TransactionCreateInput, TransactionHistoryData } from '../libs/types';
import { TransactionHistoryRepository } from '../repository/transactionHistoryRepository';

type TransactionServiceInput = Omit<TransactionCreateInput, 'date'> & {
    date: string | Date;
};

function normalizeDate(input: string | Date): string {
    const date = input instanceof Date ? input : new Date(input);
    if (Number.isNaN(date.getTime())) {
        throw new Error('Data invalida');
    }
    return date.toISOString().split('T')[0];
}

function assertValidAmount(amount: number): void {
    if (amount <= 0) {
        throw new Error('Valor deve ser maior que zero');
    }
}

export const TransactionHistoryService = {
    createTransaction: async (
        payload: TransactionServiceInput,
    ): Promise<void> => {
        assertValidAmount(payload.amount);
        await TransactionHistoryRepository.createTransaction({
            ...payload,
            date: normalizeDate(payload.date),
        });
    },
    getTransactionByQuantity: async (
        quantity: number,
    ): Promise<TransactionHistoryData[]> => {
        return await TransactionHistoryRepository.getTransactionByQuantity(
            quantity,
        );
    },
    editTransaction: async (
        id: number,
        payload: TransactionServiceInput,
    ): Promise<void> => {
        assertValidAmount(payload.amount);
        await TransactionHistoryRepository.editTransaction(id, {
            ...payload,
            date: normalizeDate(payload.date),
        });
    },
    deleteTransaction: async (id: number): Promise<void> => {
        await TransactionHistoryRepository.deleteTransaction(id);
    },
};
