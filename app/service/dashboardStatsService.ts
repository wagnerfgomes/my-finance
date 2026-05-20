import { DashboardStats, Interval } from '../libs/types';
import TransactionRepository from '../repository/dashboardRepository';
import { subDays } from '../utils/addDays';
import { dateSqliteFormatter } from '../utils/dateSqliteFormatter';
import { BanknoteArrowDown, BanknoteArrowUp, Wallet } from 'lucide-react';

const days = {
    day: 1,
    week: 7,
    month: 30
}

export const DashboardStatsService = {
    getDataDashboard: async (interval: Interval) => {

        const currentDate = new Date()

        const to = dateSqliteFormatter(currentDate)
        const from = dateSqliteFormatter(subDays(currentDate, days[interval]))

        const statsData = await TransactionRepository.getSummaryByInterval(from, to);

        const dataChart = await TransactionRepository.getChartDataByInterval(from, to)

        const stats: DashboardStats[] = [
            {
                id: 1,
                title: 'Entrada',
                amount: statsData.total_entrada,
                icon: BanknoteArrowUp,
                tailwindColor: 'success',
            },
            {
                id: 2,
                title: 'Gastos',
                amount: statsData.total_saida,
                icon: BanknoteArrowDown,
                tailwindColor: 'error',
            },
            {
                id: 3,
                title: 'Poupado',
                amount: statsData.total_poupado,
                icon: Wallet,
                tailwindColor: 'warning',
            },
        ];

        return {
            stats,
            dataChart
        }
    },
};
