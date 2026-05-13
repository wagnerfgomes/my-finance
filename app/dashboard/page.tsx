'use client'
import { BanknoteArrowDown, BanknoteArrowUp, Wallet } from 'lucide-react';
import Header from '../components/header';
import WrapperStats from '../components/wrapperStats';
import { DashboardLineChartData, DashboardStats } from '../libs/types';
import { Separator } from '@radix-ui/themes';
import LineChartDasboard from '../components/lineChart';
import TransactionHistory from '../components/transactionHistory';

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

export default function Dashboard() {
    return (
        <div className="flex flex-col flex-1 items-center justify-center bg-abyss-900 p-32 gap-32 text-abyss-50">
            <Header />
            <Separator color='gray' size={'4'}/>
            <main className="border-abyss-600 flex flex-1 w-full flex-col items-center gap-32 sm:items-start rounded-2xl ">
                <WrapperStats stats={stats} />
                <LineChartDasboard data={dataChart}/>
                <div className='flex items-center gap-32 w-full'>
                    <TransactionHistory/>
                    <div className='border border-abyss-600 flex-1 h-300'></div>
                </div>
            </main>
        </div>
    );
}
