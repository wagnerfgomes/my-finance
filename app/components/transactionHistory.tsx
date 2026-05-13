import { Button, ScrollArea, Select } from '@radix-ui/themes';
import currencyFormatter from '../utils/currencyFormatter';
import { Status, STATUSSTYLE } from '../libs/types';
import test from 'node:test';
import { Plus } from 'lucide-react';

type Item = 500 | 250 | 125 | 75;
type Value = '500' | '250' | '125' | '75';

const valueItem: Record<Value, Item> = {
    500: 500,
    250: 250,
    125: 125,
    75: 75,
};

type TransactionHistoryData = {
    id: number;
    date: string;
    amount: number;
    type: 'entrada' | 'saida' | 'poupado';
    style: Status
};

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

export default function TransactionHistory() {
    return (
        <div className="flex flex-col flex-1 border border-abyss-600 rounded-2xl p-32 gap-32">
            <div className='flex justify-between'>
                <h3 className='titlecard'>Transações</h3>
                <Select.Root defaultValue="75">
                    <div>
                        <Select.Trigger />
                    </div>
                    <Select.Content>
                        <Select.Group>
                            <Select.Label>Quantidade de Itens</Select.Label>
                            <Select.Item value="500">500</Select.Item>
                            <Select.Item value="250">250</Select.Item>
                            <Select.Item value="125">125</Select.Item>
                            <Select.Item value="75">75</Select.Item>
                        </Select.Group>
                    </Select.Content>
                </Select.Root>
            </div>
            <ScrollArea
                scrollbars="vertical"
                style={{
                    height: 500,
                    position: 'relative',
                    border: '1px solid var(--color-abyss-600)',
                    borderRadius:"16px",
                }}>
                <div className="w-full inline-flex justify-between  bg-abyss-900 p-8 absolute font-semibold border-b border-abyss-600 z-10">
                    <p className="flex-1 w-ful text-center">Data</p>
                    <p className="flex-1 w-ful text-center">Valor</p>
                    <p className="flex-1 w-ful text-center">Transação</p>
                </div>
                <ul className="flex flex-col w-full mt-40 px-16 ">
                    {data.map(({ id, date, amount, type, style }) => {
                        const { border, bg, text } = STATUSSTYLE[style];
                        return (
                            <li
                                className="inline-flex w-full justify-between py-12 text-sm border-b items-center border-abyss-800"
                                key={id}>
                                <span className="flex-1 text-center">
                                    {date}
                                </span>
                                <span className={`flex-1 text-center`}>
                                    {currencyFormatter(amount)}
                                </span>
                                <span
                                    className={`flex-1 inline-flex items-center justify-center`}>
                                    <p
                                        className={`${border} ${text} ${bg} border py-6 rounded-2xl w-100 text-center `}>
                                        {type}
                                    </p>
                                </span>
                            </li>
                        );
                    })}
                </ul>
            </ScrollArea>
            <div className='inline-flex w-ful justify-end'>
                <Button><Plus/>Nova Transação</Button>
            </div>
        </div>
    );
}
