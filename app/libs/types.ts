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
        text: 'text-green-700',
    },
    error: {
        border: 'border-red-700',
        bg: 'bg-red-700/8',
        bgSubtle: 'bg-red-700/10',
        text: 'text-red-700',
    },
    warning: {
        border: 'border-yellow-700',
        bg: 'bg-yellow-700/8',
        bgSubtle: 'bg-yellow-700/10',
        text: 'text-yellow-700',
    },
    info: {
        border: 'border-blue-700',
        bg: 'bg-blue-700/8',
        bgSubtle: 'bg-blue-700/10',
        text: 'text-blue-700',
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
};

export type Interval = 'day' | 'week' | 'month';