import { LucideIcon } from 'lucide-react';

export interface StatusStyle {
    border: string;
    bg: string;
    bgSubtle: string;
    text: string;
}

export type Status = 'success' | 'error' | 'warning' | 'info' | 'pending';

export interface DashboardStats {
    id: number;
    title: string;
    amount: number;
    icon: LucideIcon;
    tailwindColor: Status;
}

export const STATUSSTYLE: Record<Status, StatusStyle> = {
    success: {
        border: 'border-green-700',
        bg: 'bg-green-700/8',
        bgSubtle: 'bg-green-700/10',
        text: 'text-green-400',
    },
    error: {
        border: 'border-red-700',
        bg: 'bg-red-700/8',
        bgSubtle: 'bg-red-700/10',
        text: 'text-red-400',
    },
    warning: {
        border: 'border-yellow-700',
        bg: 'bg-yellow-700/8',
        bgSubtle: 'bg-yellow-700/10',
        text: 'text-yellow-400',
    },
    info: {
        border: 'border-blue-700',
        bg: 'bg-blue-700/8',
        bgSubtle: 'bg-blue-700/10',
        text: 'text-blue-400',
    },
    pending: {
        border: 'border-abyss-400',
        bg: 'bg-abyss-400/8',
        bgSubtle: 'bg-abyss-400/10',
        text: 'text-abyss-400',
    },
};

export interface DashboardLineChartData {
    id: number;
    date: string;
    entrada: number;
    gastos: number;
    poupado: number;
}

export type Interval = 'day' | 'week' | 'month';

export type Item = 500 | 250 | 125 | 75;
export type Value = '500' | '250' | '125' | '75';

export const valueItem: Record<Value, Item> = {
    500: 500,
    250: 250,
    125: 125,
    75: 75,
};

export type TransactionHistoryData = {
    id: number;
    date: string;
    amount: number;
    type: 'entrada' | 'saida' | 'poupado';
    style: Status;
};

export type TransactionCreateInput = {
    amount: number;
    date: string;
    type: 'entrada' | 'saida' | 'poupado';
};

export type WishListItem = {
    id: number;
    name: string;
    cost: number;
    isChecked: boolean;
    priority?: 'baixa' | 'media' | 'alta';
    targetDate?: string;
};