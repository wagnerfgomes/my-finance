import { Box, Card } from '@radix-ui/themes';
import { DashboardStats, STATUSSTYLE } from '../libs/types';
import currencyFormatter from '../utils/currencyFormatter';

interface WrapperStats {
    stats: DashboardStats[];
}

export default function WrapperStats({ stats }: WrapperStats) {
    return (
        <div className="w-full flex items-center gap-32">
            {stats.map(({ id, title, amount, icon, tailwindColor }) => {
                const { border, bg, text } = STATUSSTYLE[tailwindColor];
                const Icon = icon;
                return (
                    <Card
                        key={id}
                        className={`${border} border-2 rounded-2xl p-20 ${bg} flex flex-col gap-10 flex-1`}>
                        <Box
                            className="flex items-center justify-between "
                            as="div">
                            <Icon className={`${text}`} size={40} />
                            <h3 className={`text-2xl ${text} font-medium"`}>
                                {title}
                            </h3>
                        </Box>
                        <p className={`text-4xl font-semibold ${text}`}>
                            {currencyFormatter(amount)}
                        </p>
                    </Card>
                );
            })}
        </div>
    );
}
