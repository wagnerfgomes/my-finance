'use client';
import {
    BanknoteArrowDown,
    BanknoteArrowUp,
    ChartColumn,
    Wallet,
} from 'lucide-react';
import Header from '../components/header';
import WrapperStats from '../components/wrapperStats';
import {
    DashboardLineChartData,
    DashboardStats,
    Interval,
    TransactionHistoryData,
    Value,
    WishListItem,
    valueItem,
} from '../libs/types';
import { Separator } from '@radix-ui/themes';
import LineChartDasboard from '../components/lineChart';
import TransactionHistory from '../components/transactionHistory';
import WishList from '../components/wichlist';
import { useEffect, useState, useCallback } from 'react';
import { DashboardStatsService } from '../service/dashboardStatsService';
import { TransactionHistoryService } from '../service/transactionHistoryService';

const statsNull: DashboardStats[] = [
    {
        id: 1,
        title: 'Entrada',
        amount: 0,
        icon: BanknoteArrowUp,
        tailwindColor: 'success',
    },
    {
        id: 2,
        title: 'Gastos',
        amount: 0,
        icon: BanknoteArrowDown,
        tailwindColor: 'error',
    },
    {
        id: 3,
        title: 'Poupado',
        amount: 0,
        icon: Wallet,
        tailwindColor: 'warning',
    },
];

const dataChart: DashboardLineChartData[] = [
    {
        id: 1,
        date: '2025-02-01',
        entrada: 500,
        gastos: 100,
        poupado: 20,
    },
    {
        id: 2,
        date: '2025-02-02',
        entrada: 450,
        gastos: 150,
        poupado: 25,
    },
    {
        id: 3,
        date: '2025-02-03',
        entrada: 600,
        gastos: 200,
        poupado: 35,
    },
    {
        id: 4,
        date: '2025-02-04',
        entrada: 350,
        gastos: 120,
        poupado: 18,
    },
    {
        id: 5,
        date: '2025-02-05',
        entrada: 700,
        gastos: 250,
        poupado: 50,
    },
    {
        id: 6,
        date: '2025-02-06',
        entrada: 400,
        gastos: 180,
        poupado: 22,
    },
    {
        id: 7,
        date: '2025-02-07',
        entrada: 550,
        gastos: 220,
        poupado: 40,
    },
];

const list: WishListItem[] = [
    {
        id: 1,
        name: 'MacBook Pro M3',
        cost: 15000,
        isChecked: false,
        priority: 'alta',
        targetDate: '2025-06-01',
    },
    {
        id: 2,
        name: 'Teclado Mecânico Keychron',
        cost: 800,
        isChecked: false,
        priority: 'media',
        targetDate: '2025-04-15',
    },
    {
        id: 3,
        name: 'Monitor LG 27"',
        cost: 2500,
        isChecked: true,
        priority: 'alta',
    },
    {
        id: 4,
        name: 'Cadeira Gamer',
        cost: 1800,
        isChecked: false,
        priority: 'baixa',
        targetDate: '2025-08-01',
    },
    {
        id: 5,
        name: 'Headset Sony WH-1000XM5',
        cost: 1200,
        isChecked: true,
        priority: 'media',
    },
    {
        id: 6,
        name: 'iPad Pro',
        cost: 9000,
        isChecked: false,
        priority: 'baixa',
        targetDate: '2025-12-01',
    },
];

export default function Dashboard() {
    const [dataDashboard, setDataDashboard] = useState<{
        stats: DashboardStats[];
        dataChart: DashboardLineChartData[];
    } | null>();

    const [historyData, setHistoryData] = useState<TransactionHistoryData[]>([]);
    const [historyQuantity, setHistoryQuantity] = useState<Value>('75');

    const [intervalDashboard, setIntervalDashboard] =
        useState<Interval>('month');

    const fetchDashboardData = useCallback(async () => {
        try {
            const dashboardData =
                await DashboardStatsService.getDataDashboard(intervalDashboard);
            setDataDashboard(dashboardData);
        } catch {
            setDataDashboard({ stats: statsNull, dataChart });
        }
    }, [intervalDashboard]);

    const fetchTransactionHistory = useCallback(async (quantity: Value) => {
        try {
            const items = await TransactionHistoryService.getTransactionByQuantity(
                valueItem[quantity],
            );
            setHistoryData(items);
        } catch {
            setHistoryData([]);
        }
    }, []);

    async function onValueChange(interval: Interval){
        setIntervalDashboard(interval)
        await fetchDashboardData()
    }

    async function onHistoryQuantityChange(value: Value) {
        setHistoryQuantity(value);
        await fetchTransactionHistory(value);
    }

    async function onCreateTransaction(payload: {
        amount: number;
        date: string;
        type: 'entrada' | 'saida' | 'poupado';
    }) {
        await TransactionHistoryService.createTransaction(payload);
        await fetchTransactionHistory(historyQuantity);
        await fetchDashboardData();
    }

    async function onEditTransaction(
        id: number,
        payload: {
            amount: number;
            date: string;
            type: 'entrada' | 'saida' | 'poupado';
        },
    ) {
        await TransactionHistoryService.editTransaction(id, payload);
        await fetchTransactionHistory(historyQuantity);
        await fetchDashboardData();
    }

    async function onDeleteTransaction(id: number) {
        await TransactionHistoryService.deleteTransaction(id);
        await fetchTransactionHistory(historyQuantity);
        await fetchDashboardData();
    }

    useEffect(() => {
        async function load() { await fetchDashboardData(); }
        load();
    }, [fetchDashboardData]);

    useEffect(() => {
        async function loadHistory() {
            await fetchTransactionHistory(historyQuantity);
        }
        loadHistory();
    }, [fetchTransactionHistory, historyQuantity]);

    return (
        <div className="flex flex-col flex-1 items-center justify-center bg-abyss-900 p-32 gap-32 text-abyss-50">
            <Header />
            <Separator color="gray" size={'4'} />
            <main className="border-abyss-600 flex flex-1 w-full flex-col items-center gap-32 sm:items-start rounded-2xl ">
                <WrapperStats
                    onValueChange={onValueChange}
                    stats={dataDashboard ? dataDashboard.stats : statsNull}
                />
                {dataDashboard?.dataChart ? (
                    <LineChartDasboard data={dataDashboard.dataChart} />
                ) : (
                    <div className="card w-full h-400 gap-16 flex justify-center items-center">
                        <h3 className="titlecard text-5xl flex gap-16 items-center">
                            Gráfico sem Dados <ChartColumn size={54} />
                        </h3>
                    </div>
                )}
                <div className="flex h-900 gap-32 w-full">
                    <TransactionHistory
                        data={historyData}
                        onValueChange={onHistoryQuantityChange}
                        onCreateTransaction={onCreateTransaction}
                        onEditTransaction={onEditTransaction}
                        onDeleteTransaction={onDeleteTransaction}
                    />
                    <WishList list={list} />
                </div>
            </main>
        </div>
    );
}
