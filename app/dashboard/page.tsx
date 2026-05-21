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
import { WishListService } from '../service/wishListService';
import { toast } from 'sonner';
import useAuth from '../contexts/AuthContext';
import { useRouter } from 'next/navigation';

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

export default function Dashboard() {

    const {user} = useAuth()
    const router = useRouter()
    const [dataDashboard, setDataDashboard] = useState<{
        stats: DashboardStats[];
        dataChart: DashboardLineChartData[];
    } | null>();

    const [historyData, setHistoryData] = useState<TransactionHistoryData[]>([]);
    const [historyQuantity, setHistoryQuantity] = useState<Value>('75');
    const [wishListData, setWishListData] = useState<WishListItem[]>([]);

    const [intervalDashboard, setIntervalDashboard] =
        useState<Interval>('month');

    const fetchDashboardData = useCallback(async () => {
        try {
            const dashboardData =
                await DashboardStatsService.getDataDashboard(intervalDashboard);
            setDataDashboard(dashboardData);
        } catch {
            setDataDashboard(null);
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

    const fetchWishList = useCallback(async () => {
        try {
            const items = await WishListService.list();
            setWishListData(items);
        } catch {
            setWishListData([]);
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
        try {
            await TransactionHistoryService.createTransaction(payload);
            await fetchTransactionHistory(historyQuantity);
            await fetchDashboardData();
        } catch (error) {
            toast.error(
                error instanceof Error
                    ? error.message
                    : 'Nao foi possivel salvar a transacao',
            );
        }
    }

    async function onAddItem(payload: Omit<WishListItem, 'id'>) {
        try {
            await WishListService.create(payload);
            await fetchWishList();
        } catch (error) {
            toast.error(
                error instanceof Error
                    ? error.message
                    : 'Nao foi possivel adicionar o item',
            );
        }
    }

    async function onEditItem(item: WishListItem) {
        const { id, ...payload } = item;
        try {
            await WishListService.edit(id, payload);
            await fetchWishList();
        } catch (error) {
            toast.error(
                error instanceof Error
                    ? error.message
                    : 'Nao foi possivel atualizar o item',
            );
        }
    }

    async function onDeleteItem(id: number) {
        try {
            await WishListService.delete(id);
            await fetchWishList();
        } catch (error) {
            toast.error(
                error instanceof Error
                    ? error.message
                    : 'Nao foi possivel excluir o item',
            );
        }
    }

    async function onToggleCheckedItem(id: number, change: boolean) {
        try {
            await WishListService.toggleChecked(id, change);
            await fetchWishList();
        } catch (error) {
            toast.error(
                error instanceof Error
                    ? error.message
                    : 'Nao foi possivel atualizar o item',
            );
        }
    }

    async function onEditTransaction(
        id: number,
        payload: {
            amount: number;
            date: string;
            type: 'entrada' | 'saida' | 'poupado';
        },
    ) {
        try {
            await TransactionHistoryService.editTransaction(id, payload);
            await fetchTransactionHistory(historyQuantity);
            await fetchDashboardData();
        } catch (error) {
            toast.error(
                error instanceof Error
                    ? error.message
                    : 'Nao foi possivel atualizar a transacao',
            );
        }
    }

    async function onDeleteTransaction(id: number) {
        try {
            await TransactionHistoryService.deleteTransaction(id);
            await fetchTransactionHistory(historyQuantity);
            await fetchDashboardData();
        } catch (error) {
            toast.error(
                error instanceof Error
                    ? error.message
                    : 'Nao foi possivel excluir a transacao',
            );
        }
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

    useEffect(() => {
        async function loadWishList() {
            await fetchWishList();
        }
        loadWishList();
    }, [fetchWishList]);

    useEffect(()=>{
        if(!user){
            router.replace("/login")
        }
    })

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
                    <WishList
                        list={wishListData}
                        onAddTransaction={async transaction => {
                            try {
                                await TransactionHistoryService.createTransaction({
                                    amount: transaction.amount,
                                    date: transaction.date,
                                    type: transaction.type,
                                });
                                await fetchTransactionHistory(historyQuantity);
                                await fetchDashboardData();
                            } catch (error) {
                                toast.error(
                                    error instanceof Error
                                        ? error.message
                                        : 'Nao foi possivel registrar a transacao',
                                );
                            }
                        }}
                        onToggleCheckedItem={onToggleCheckedItem}
                        onAddItem={onAddItem}
                        onEditItem={onEditItem}
                        onDeleteItem={onDeleteItem}
                    />
                </div>
            </main>
        </div>
    );
}
