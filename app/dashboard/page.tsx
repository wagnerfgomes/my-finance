import { BanknoteArrowDown, BanknoteArrowUp, Wallet } from 'lucide-react';
import Header from '../components/header';
import WrapperStats from '../components/wrapperStats';
import { DashboardStats } from '../libs/types';
import { Separator } from '@radix-ui/themes';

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

export default function Dashboard() {
    return (
        <div className="flex flex-col flex-1 items-center justify-center bg-abyss-900 p-32 gap-32 text-abyss-50">
            <Header />
            <Separator color='gray' size={'4'}/>
            <main className="border-abyss-600 flex flex-1 w-full flex-col items-center justify-between sm:items-start rounded-2xl ">
                <WrapperStats stats={stats} />
            </main>
        </div>
    );
}
