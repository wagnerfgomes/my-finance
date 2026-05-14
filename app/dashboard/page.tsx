'use client'
import { BanknoteArrowDown, BanknoteArrowUp, Wallet } from 'lucide-react';
import Header from '../components/header';
import WrapperStats from '../components/wrapperStats';
import { DashboardLineChartData, DashboardStats, TransactionHistoryData, WishListItem } from '../libs/types';
import { Separator } from '@radix-ui/themes';
import LineChartDasboard from '../components/lineChart';
import TransactionHistory from '../components/transactionHistory';
import WishList from '../components/wichlist';

const stats: DashboardStats[] = [
    {
        id: 1,
        title: 'Entrada',
        amount: 300,
        icon: BanknoteArrowUp,
        tailwindColor: 'success',
    },
    {
        id: 2,
        title: 'Gastos',
        amount: 1000,
        icon: BanknoteArrowDown,
        tailwindColor: 'error',
    },
    {
        id: 3,
        title: 'Poupado',
        amount: 500,
        icon: Wallet,
        tailwindColor: 'warning',
    },
];

const dataChart: DashboardLineChartData[] = [
    {
        id:1,
        date: "2025-02-01",
        entrada: 500,
        gastos: 100,
        poupado: 20
    }
,
    {
        id: 2,
        date: "2025-02-02",
        entrada: 450,
        gastos: 150,
        poupado: 25
    },
    {
        id: 3,
        date: "2025-02-03",
        entrada: 600,
        gastos: 200,
        poupado: 35
    },
    {
        id: 4,
        date: "2025-02-04",
        entrada: 350,
        gastos: 120,
        poupado: 18
    },
    {
        id: 5,
        date: "2025-02-05",
        entrada: 700,
        gastos: 250,
        poupado: 50
    },
    {
        id: 6,
        date: "2025-02-06",
        entrada: 400,
        gastos: 180,
        poupado: 22
    },
    {
        id: 7,
        date: "2025-02-07",
        entrada: 550,
        gastos: 220,
        poupado: 40
    }
]

const data: TransactionHistoryData[] = [
    {
        id: 1,
        date: '2024-01-15',
        amount: 1500,
        type: 'entrada',
        style: 'success',
    },
    {
        id: 2,
        date: '2024-01-16',
        amount: 280,
        type: 'saida',
        style: 'error',
    },
    {
        id: 3,
        date: '2024-01-17',
        amount: 500,
        type: 'poupado',
        style: 'warning',
    },
    {
        id: 4,
        date: '2024-01-18',
        amount: 2000,
        type: 'entrada',
        style: 'success',
    },
    {
        id: 5,
        date: '2024-01-19',
        amount: 120,
        type: 'saida',
        style: 'error',
    },
    {
        id: 6,
        date: '2024-01-20',
        amount: 750,
        type: 'poupado',
        style: 'warning',
    },
    {
        id: 7,
        date: '2024-01-21',
        amount: 1200,
        type: 'entrada',
        style: 'success',
    },
    {
        id: 8,
        date: '2024-01-22',
        amount: 450,
        type: 'saida',
        style: 'error',
    },
    {
        id: 9,
        date: '2024-01-22',
        amount: 450,
        type: 'saida',
        style: 'error',
    },
    {
        id: 10,
        date: '2024-01-22',
        amount: 450,
        type: 'saida',
        style: 'error',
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
        priority: 'média',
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
        priority: 'média',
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
    return (
        <div className="flex flex-col flex-1 items-center justify-center bg-abyss-900 p-32 gap-32 text-abyss-50">
            <Header />
            <Separator color='gray' size={'4'}/>
            <main className="border-abyss-600 flex flex-1 w-full flex-col items-center gap-32 sm:items-start rounded-2xl ">
                <WrapperStats stats={stats} />
                <LineChartDasboard data={dataChart}/>
                <div className='flex h-900 gap-32 w-full'>
                    <TransactionHistory data={data}/>
                    <WishList list={list} />
                </div>
            </main>
        </div>
    );
}
