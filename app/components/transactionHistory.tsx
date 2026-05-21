import {
    Button,
    Dialog,
    Flex,
    ScrollArea,
    Select,
    Text,
    TextField,
} from '@radix-ui/themes';
import currencyFormatter from '../utils/currencyFormatter';
import {
    STATUSSTYLE,
    TransactionCreateInput,
    TransactionHistoryData,
    Value,
} from '../libs/types';
import { Edit, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';

export interface TransactionHistoryProp {
    data: TransactionHistoryData[];
    onValueChange?: (value: Value) => void;
    onCreateTransaction?: (payload: TransactionCreateInput) => void;
    onEditTransaction?: (
        id: number,
        payload: TransactionCreateInput,
    ) => void;
    onDeleteTransaction?: (id: number) => void;
}

export default function TransactionHistory({
    data,
    onValueChange,
    onCreateTransaction,
    onEditTransaction,
    onDeleteTransaction,
}: TransactionHistoryProp) {
    const [value, setValue] = useState<Value>('75');
    const [amountInput, setAmountInput] = useState('');
    const [transactionType, setTransactionType] =
        useState<TransactionCreateInput['type']>('entrada');
    const [editOpen, setEditOpen] = useState(false);
    const [editId, setEditId] = useState<number | null>(null);
    const [editAmount, setEditAmount] = useState('');
    const [editType, setEditType] = useState<TransactionCreateInput['type']>(
        'entrada',
    );

    function onValueChangeLocal(value: Value) {
        setValue(value);
        onValueChange?.(value);
    }

    function handleSaveTransaction() {
        const amount = Number(amountInput);
        if (!onCreateTransaction || Number.isNaN(amount) || amount <= 0) return;

        onCreateTransaction({
            amount,
            date: new Date().toISOString().split('T')[0],
            type: transactionType,
        });

        setAmountInput('');
        setTransactionType('entrada');
    }

    function handleOpenEdit(item: TransactionHistoryData) {
        setEditId(item.id);
        setEditAmount(String(item.amount));
        setEditType(item.type);
        setEditOpen(true);
    }

    function handleSaveEdit() {
        if (editId === null) return;
        const amount = Number(editAmount);
        if (!onEditTransaction || Number.isNaN(amount) || amount <= 0) return;

        onEditTransaction(editId, {
            amount,
            date: new Date().toISOString().split('T')[0],
            type: editType,
        });

        setEditOpen(false);
        setEditId(null);
    }

    function handleDelete(id: number) {
        onDeleteTransaction?.(id);
    }

    return (
        <div className="flex flex-col flex-1 card gap-32 h-full">
            <div className="flex justify-between">
                <h3 className="titlecard">Transações</h3>
                <Select.Root value={value} onValueChange={onValueChangeLocal}>
                    <div className="flex items-center gap-12">
                        <p className="text-abyss-400">Quantidades de Itens:</p>
                        <Select.Trigger variant="soft" color="gray" />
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
                    height: '100%',
                    position: 'relative',
                    border: '1px solid var(--color-abyss-600)',
                    borderRadius: '16px',
                }}>
                <div className="w-full inline-flex justify-between  bg-abyss-900 p-8 absolute font-semibold border-b border-abyss-600 z-10">
                    <p className="flex-1 w-ful text-center">Data</p>
                    <p className="flex-1 w-ful text-center">Valor</p>
                    <p className="flex-1 w-ful text-center">Transação</p>
                    <p className="flex-1 w-ful text-center">Ações</p>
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
                                <span
                                    className={`flex-1 inline-flex items-center justify-center gap-16`}>
                                    <Button
                                        variant="ghost"
                                        title="Excluir"
                                        onClick={() => handleDelete(id)}>
                                        <Trash2 size={20} />
                                    </Button>
                                    <Button
                                        variant="ghost"
                                        title="Editar"
                                        onClick={() =>
                                            handleOpenEdit({
                                                id,
                                                date,
                                                amount,
                                                type,
                                                style,
                                            })
                                        }>
                                        <Edit size={20} />
                                    </Button>
                                </span>
                            </li>
                        );
                    })}
                </ul>
            </ScrollArea>
            <Dialog.Root open={editOpen} onOpenChange={setEditOpen}>
                <Dialog.Content maxWidth="450px">
                    <Dialog.Title>Editar transação</Dialog.Title>
                    <Dialog.Description size="2" mb="4">
                        Ajuste os dados
                    </Dialog.Description>

                    <Flex direction="column" gap="3">
                        <label>
                            <Text as="div" size="2" mb="1" weight="bold">
                                Valor
                            </Text>
                            <TextField.Root
                                value={editAmount}
                                onChange={event =>
                                    setEditAmount(event.target.value)
                                }
                                placeholder="Digite o Valor"
                            />
                        </label>
                        <label>
                            <Text as="div" size="2" mb="1" weight="bold">
                                Tipo de Transação
                            </Text>
                            <Select.Root
                                value={editType}
                                onValueChange={value =>
                                    setEditType(
                                        value as TransactionCreateInput['type'],
                                    )
                                }>
                                <Select.Trigger />
                                <Select.Content>
                                    <Select.Group>
                                        <Select.Label>
                                            Tipo de Transação
                                        </Select.Label>
                                        <Select.Item value="entrada">
                                            Entrada
                                        </Select.Item>
                                        <Select.Item value="saida">
                                            Saída
                                        </Select.Item>
                                        <Select.Item value="poupado">
                                            Poupado
                                        </Select.Item>
                                    </Select.Group>
                                </Select.Content>
                            </Select.Root>
                        </label>
                    </Flex>

                    <Flex gap="3" mt="4" justify="end">
                        <Dialog.Close>
                            <Button variant="soft" color="gray">
                                Cancelar
                            </Button>
                        </Dialog.Close>
                        <Button
                            onClick={handleSaveEdit}
                            disabled={!editAmount.trim()}>
                            salvar
                        </Button>
                    </Flex>
                </Dialog.Content>
            </Dialog.Root>
            <div className="inline-flex w-ful justify-end">
                <Dialog.Root>
                    <Dialog.Trigger>
                        <Button>
                            <Plus />
                            Nova Transação
                        </Button>
                    </Dialog.Trigger>

                    <Dialog.Content maxWidth="450px">
                        <Dialog.Title>Realizar Nova transação</Dialog.Title>
                        <Dialog.Description size="2" mb="4">
                            Preencha os dados
                        </Dialog.Description>

                        <Flex direction="column" gap="3">
                            <label>
                                <Text as="div" size="2" mb="1" weight="bold">
                                    Valor
                                </Text>
                                <TextField.Root
                                    value={amountInput}
                                    onChange={event =>
                                        setAmountInput(event.target.value)
                                    }
                                    placeholder="Digite o Valor"
                                />
                            </label>
                            <label>
                                <Text as="div" size="2" mb="1" weight="bold">
                                    Tipo de Transação
                                </Text>
                                <Select.Root
                                    value={transactionType}
                                    onValueChange={value =>
                                        setTransactionType(
                                            value as TransactionCreateInput['type'],
                                        )
                                    }>
                                    <Select.Trigger />
                                    <Select.Content>
                                        <Select.Group>
                                            <Select.Label>
                                                Tipo de Transação
                                            </Select.Label>
                                            <Select.Item value="entrada">
                                                Entrada
                                            </Select.Item>
                                            <Select.Item value="saida">
                                                Saída
                                            </Select.Item>
                                            <Select.Item value="poupado">
                                                Poupado
                                            </Select.Item>
                                        </Select.Group>
                                    </Select.Content>
                                </Select.Root>
                            </label>
                        </Flex>

                        <Flex gap="3" mt="4" justify="end">
                            <Dialog.Close>
                                <Button variant="soft" color="gray">
                                    Cancelar
                                </Button>
                            </Dialog.Close>
                            <Dialog.Close>
                                <Button
                                    onClick={handleSaveTransaction}
                                    disabled={!amountInput.trim()}>
                                    salvar
                                </Button>
                            </Dialog.Close>
                        </Flex>
                    </Dialog.Content>
                </Dialog.Root>
            </div>
        </div>
    );
}
