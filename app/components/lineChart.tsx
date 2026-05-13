'use client';
import {
    CartesianGrid,
    Legend,
    Line,
    LineChart,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from 'recharts';
import currencyFormatter from '../utils/currencyFormatter';
import { Select } from '@radix-ui/themes';
import { useState } from 'react';
import { DashboardLineChartData } from '../libs/types';

interface LineChartProps {
    data: DashboardLineChartData[];
    onIntervalChange?: (value: Interval) => void;
}

type Interval = 'day' | 'week' | 'month';

export default function LineChartDashboard({
    data,
    onIntervalChange,
}: LineChartProps) {
    const [interval, setInterval] = useState<Interval>('month');
    return (
        <div className="border-abyss-600 border rounded-2xl w-full h-400 p-32 gap-16 flex flex-col">
            <div className="flex justify-between">
                <h3 className="text-2xl text-abyss-400 font-medium">
                    Gráfico de movimentação financeira
                </h3>
                <Select.Root
                    value={interval}
                    onValueChange={(value: Interval) => {
                        setInterval(value);
                        onIntervalChange?.(value);
                    }}>
                    <Select.Trigger variant="ghost" />
                    <Select.Content>
                        <Select.Group>
                            <Select.Label>Intervalo</Select.Label>
                            <Select.Item value="day">Dia</Select.Item>
                            <Select.Item value="week">Semana</Select.Item>
                            <Select.Item value="month">Mês</Select.Item>
                        </Select.Group>
                    </Select.Content>
                </Select.Root>
            </div>

            <ResponsiveContainer width="100%" height="100%">
                <LineChart
                    data={data}
                    margin={{ top: 8, right: 16, left: 0, bottom: 8 }}>
                    <CartesianGrid
                        strokeDasharray="3 3"
                        stroke="var(--color-abyss-800)"
                    />

                    <XAxis
                        dataKey="date"
                        stroke="var(--color-abyss-400)"
                        tick={{ fill: 'var(--color-abyss-400)', fontSize: 10 }}
                        angle={-35}
                        textAnchor="end"
                        axisLine={{ stroke: 'var(--color-abyss-700)' }}
                        tickLine={false}
                    />

                    <YAxis
                        stroke="var(--color-abyss-400)"
                        tick={{ fill: 'var(--color-abyss-400)', fontSize: 12 }}
                        axisLine={{ stroke: 'var(--color-abyss-700)' }}
                        tickLine={false}
                        width={60}
                    />

                    <Tooltip
                        cursor={{ stroke: 'var(--color-abyss-600)' }}
                        contentStyle={{
                            backgroundColor: 'var(--color-abyss-900)',
                            borderColor: 'var(--color-abyss-700)',
                            borderRadius: '12px',
                            padding: '12px 16px',
                        }}
                        labelStyle={{
                            color: 'var(--color-abyss-300)',
                            marginBottom: '8px',
                        }}
                        formatter={value => currencyFormatter(Number(value))}
                    />

                    <Legend
                        wrapperStyle={{
                            color: 'var(--color-abyss-300)',
                            fontSize: '12px',
                            paddingTop: '16px',
                        }}
                    />

                    <Line
                        type="monotone"
                        dataKey="entrada"
                        strokeWidth={2}
                        stroke="var(--color-green-500)"
                        dot={{ fill: 'var(--color-green-500)', r: 3 }}
                        activeDot={{
                            r: 6,
                            stroke: 'var(--color-abyss-900)',
                            strokeWidth: 2,
                        }}
                    />

                    <Line
                        type="monotone"
                        dataKey="gastos"
                        strokeWidth={2}
                        stroke="var(--color-red-500)"
                        dot={{ fill: 'var(--color-red-500)', r: 3 }}
                        activeDot={{
                            r: 6,
                            stroke: 'var(--color-abyss-900)',
                            strokeWidth: 2,
                        }}
                    />

                    <Line
                        type="monotone"
                        dataKey="poupado"
                        strokeWidth={2}
                        stroke="var(--color-amber-500)"
                        dot={{ fill: 'var(--color-amber-500)', r: 3 }}
                        activeDot={{
                            r: 6,
                            stroke: 'var(--color-abyss-900)',
                            strokeWidth: 2,
                        }}
                    />
                </LineChart>
            </ResponsiveContainer>
        </div>
    );
}
