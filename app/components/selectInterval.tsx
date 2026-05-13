import { Select } from '@radix-ui/themes';
import { useState } from 'react';
import { Interval } from '../libs/types';

interface SelectInterval {
    onIntervalChange?: (interval:Interval)=>void;
}

export default function SelectInterval({ onIntervalChange }: SelectInterval) {
    const [interval, setInterval] = useState<Interval>('month');
    return (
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
    );
}
