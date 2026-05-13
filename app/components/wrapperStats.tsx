'use client'
import { DashboardStats, Interval, STATUSSTYLE } from '../libs/types';
import currencyFormatter from '../utils/currencyFormatter';
import SelectInterval from './selectInterval';

interface WrapperStats {
    stats: DashboardStats[];
    onValueChange?: (interval: Interval)=>void
}

export default function WrapperStats({ stats, onValueChange }: WrapperStats) {
    return (
        <div className="flex flex-col gap-16 w-full">
            <div className='flex justify-between items-center'>
                <h3 className="titlecard">
                    Resumo de Totais
                </h3>
                <SelectInterval onIntervalChange={onValueChange} />
            </div>
            <div className="w-full flex items-center gap-32">
                {stats.map(({ id, title, amount, icon, tailwindColor }) => {
                    const { border, bg, text } = STATUSSTYLE[tailwindColor];
                    const Icon = icon;
                    return (
                        <div
                            key={id}
                            className={`${border} border rounded-2xl p-20 ${bg} flex flex-col gap-16 flex-1 card`}>
                            <div className="flex items-center justify-between ">
                                <Icon className={`${text}`} size={40} />
                                <p className={`text-4xl font-semibold ${text}`}>
                                    {currencyFormatter(amount)}
                                </p>
                            </div>
                            <h3 className={`text-2xl ${text} font-semibold"`}>
                                {title}
                            </h3>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
