'use client';

import { useState } from 'react';
import { Edit, Plus, Trash2 } from 'lucide-react';
import { Button, Dialog, ScrollArea } from '@radix-ui/themes';
import { TransactionHistoryData, WishListItem } from '../libs/types';
import currencyFormatter from '../utils/currencyFormatter';

export interface WishListProps {
    list: WishListItem[];
    onToggleCheckedItem?: (id: number, change: boolean) => void;
    onAddTransaction?: (
        transaction: Omit<TransactionHistoryData, 'id'>,
    ) => void;
    onDeleteItem?: (id: number) => void;
    onEditItem?: (item: WishListItem) => void;
    onAddItem?: (item: Omit<WishListItem, 'id'>) => void;
}

const priorityStyle: Record<NonNullable<WishListItem['priority']>, string> = {
    baixa: 'text-abyss-400 border-abyss-600',
    media: 'text-amber-500 border-amber-700',
    alta: 'text-red-500 border-red-700',
};

const inputClass =
    'w-full bg-abyss-800 border border-abyss-700 rounded-lg px-12 py-8 text-abyss-50 text-sm outline-none focus:border-indigo-500 transition-colors placeholder:text-abyss-500';

const emptyForm = {
    name: '',
    cost: '',
    priority: '' as WishListItem['priority'] | '',
    targetDate: '',
};

export default function WishList({
    list,
    onToggleCheckedItem,
    onAddTransaction,
    onDeleteItem,
    onEditItem,
    onAddItem,
}: WishListProps) {
    const [modalItem, setModalItem] = useState<WishListItem | null>(null);
    const [deleteItem, setDeleteItem] = useState<WishListItem | null>(null);
    const [addOpen, setAddOpen] = useState(false);
    const [form, setForm] = useState(emptyForm);
    const [editItem, setEditItem] = useState<WishListItem | null>(null);
    const [editForm, setEditForm] = useState(emptyForm);

    const toBuy = list.filter(item => !item.isChecked);
    const bought = list.filter(item => item.isChecked);

    function handleCheckItem(item: WishListItem) {
        setModalItem(item);
    }

    function handleConfirmTransaction() {
        if (!modalItem) return;
        onAddTransaction?.({
            date: new Date().toISOString().split('T')[0],
            amount: modalItem.cost,
            type: 'saida',
            style: 'error',
        });
        onToggleCheckedItem?.(modalItem.id, true);
        setModalItem(null);
    }

    function handleSkipTransaction() {
        if (!modalItem) return;
        onToggleCheckedItem?.(modalItem.id, true);
        setModalItem(null);
    }

    function handleRequestDelete(item: WishListItem) {
        setDeleteItem(item);
    }

    function handleConfirmDelete() {
        if (!deleteItem) return;
        onDeleteItem?.(deleteItem.id);
        setDeleteItem(null);
    }

    function handleOpenEdit(item: WishListItem) {
        setEditItem(item);
        setEditForm({
            name: item.name,
            cost: String(item.cost),
            priority: item.priority ?? '',
            targetDate: item.targetDate ?? '',
        });
    }

    function handleSaveEdit() {
        if (!editItem) return;
        const cost = parseFloat(editForm.cost);
        if (!editForm.name.trim() || isNaN(cost) || cost <= 0) return;
        onEditItem?.({
            ...editItem,
            name: editForm.name.trim(),
            cost,
            priority: editForm.priority || undefined,
            targetDate: editForm.targetDate || undefined,
        });
        setEditItem(null);
    }

    function handleAddItem() {
        const cost = parseFloat(form.cost);
        if (!form.name.trim() || isNaN(cost) || cost <= 0) return;

        onAddItem?.({
            name: form.name.trim(),
            cost,
            isChecked: false,
            priority: form.priority || undefined,
            targetDate: form.targetDate || undefined,
        });

        setForm(emptyForm);
        setAddOpen(false);
    }

    return (
        <div className="card flex-1 flex flex-col gap-24">
            {/* Header */}
            <div className="flex items-center justify-between">
                <h2 className="titlecard">Wish List</h2>
                <Dialog.Root
                    open={addOpen}
                    onOpenChange={open => {
                        setAddOpen(open);
                        if (!open) setForm(emptyForm);
                    }}>
                    <Dialog.Trigger>
                        <Button>
                            <Plus size={24} />
                            Adicionar item
                        </Button>
                    </Dialog.Trigger>

                    <Dialog.Content className="bg-abyss-900! border! border-abyss-700! rounded-2xl p-32! flex flex-col gap-24 max-w-110 w-full">
                        <div className="flex flex-col gap-4">
                            <Dialog.Title className="text-xl! text-abyss-50! font-medium! m-0!">
                                Novo item
                            </Dialog.Title>
                            <Dialog.Description className="text-abyss-400! text-sm! m-0!">
                                Preencha os dados do item que deseja adicionar à
                                lista.
                            </Dialog.Description>
                        </div>

                        <div className="flex flex-col gap-16">
                            <div className="flex flex-col gap-6">
                                <label className="text-abyss-300 text-xs font-medium uppercase tracking-wide">
                                    Nome <span className="text-red-500">*</span>
                                </label>
                                <input
                                    className={inputClass}
                                    placeholder="ex: MacBook Pro M3"
                                    value={form.name}
                                    onChange={e =>
                                        setForm(f => ({
                                            ...f,
                                            name: e.target.value,
                                        }))
                                    }
                                />
                            </div>

                            <div className="flex flex-col gap-6">
                                <label className="text-abyss-300 text-xs font-medium uppercase tracking-wide">
                                    Custo (R$){' '}
                                    <span className="text-red-500">*</span>
                                </label>
                                <input
                                    className={inputClass}
                                    type="number"
                                    min="0"
                                    step="0.01"
                                    placeholder="0,00"
                                    value={form.cost}
                                    onChange={e =>
                                        setForm(f => ({
                                            ...f,
                                            cost: e.target.value,
                                        }))
                                    }
                                />
                            </div>

                            <div className="flex gap-16">
                                <div className="flex flex-col gap-6 flex-1">
                                    <label className="text-abyss-300 text-xs font-medium uppercase tracking-wide">
                                        Prioridade
                                    </label>
                                    <select
                                        className={inputClass}
                                        value={form.priority}
                                        onChange={e =>
                                            setForm(f => ({
                                                ...f,
                                                priority: e.target.value as
                                                    | WishListItem['priority']
                                                    | '',
                                            }))
                                        }>
                                        <option value="">
                                            — sem prioridade
                                        </option>
                                        <option value="baixa">Baixa</option>
                                        <option value="media">Média</option>
                                        <option value="alta">Alta</option>
                                    </select>
                                </div>

                                <div className="flex flex-col gap-6 flex-1">
                                    <label className="text-abyss-300 text-xs font-medium uppercase tracking-wide">
                                        Data alvo
                                    </label>
                                    <input
                                        className={inputClass}
                                        type="date"
                                        value={form.targetDate}
                                        onChange={e =>
                                            setForm(f => ({
                                                ...f,
                                                targetDate: e.target.value,
                                            }))
                                        }
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="flex gap-12 justify-end items-center pt-8 border-t border-abyss-700">
                            <Dialog.Close>
                                <Button variant="soft" color="gray">
                                    Cancelar
                                </Button>
                            </Dialog.Close>
                            <Button
                                variant="solid"
                                disabled={!form.name.trim() || !form.cost}
                                onClick={handleAddItem}>
                                Adicionar
                            </Button>
                        </div>
                    </Dialog.Content>
                </Dialog.Root>
            </div>

            <div className="flex flex-1 flex-col gap-32">

                <section className="flex flex-col gap-12">
                    <h2 className="text-lg text-abyss-300 font-medium">
                        A comprar ({toBuy.length})
                    </h2>
                    <ScrollArea
                        scrollbars="vertical"
                        style={{
                            height: 200,
                            border: '1px solid var(--color-abyss-700)',
                            borderRadius: '12px',
                            flex: 1,
                        }}>
                        <ul className="flex flex-col gap-8 p-8">
                            {toBuy.map(item => (
                                <WishListRow
                                    key={item.id}
                                    item={item}
                                    onCheck={() => handleCheckItem(item)}
                                    onDelete={() => handleRequestDelete(item)}
                                    onEdit={() => handleOpenEdit(item)}
                                />
                            ))}
                            {toBuy.length === 0 && (
                                <p className="text-abyss-500 text-sm p-8">
                                    Nenhum item na lista.
                                </p>
                            )}
                        </ul>
                    </ScrollArea>
                </section>

                <section className="flex flex-col gap-12 flex-1">
                    <h2 className="text-lg text-abyss-300 font-medium">
                        Comprado ({bought.length})
                    </h2>
                    <ScrollArea
                        scrollbars="vertical"
                        style={{
                            height: '100%',
                            border: '1px solid var(--color-abyss-700)',
                            borderRadius: '12px',
                        }}>
                        <ul className="flex flex-col gap-8 p-8">
                            {bought.map(item => (
                                <WishListRow
                                    key={item.id}
                                    item={item}
                                    onCheck={() => {}}
                                    onDelete={() => handleRequestDelete(item)}
                                    onEdit={() => handleOpenEdit(item)}
                                />
                            ))}
                            {bought.length === 0 && (
                                <p className="text-abyss-500 text-sm p-8">
                                    Nenhum item comprado ainda.
                                </p>
                            )}
                        </ul>
                    </ScrollArea>
                </section>
            </div>


            <Dialog.Root
                open={!!editItem}
                onOpenChange={open => {
                    if (!open) setEditItem(null);
                }}>
                <Dialog.Content className="bg-abyss-900! border! border-abyss-700! rounded-2xl p-32! flex flex-col gap-24 max-w-110 w-full">
                    <div className="flex flex-col gap-4">
                        <Dialog.Title className="text-xl! text-abyss-50! font-medium! m-0!">
                            Editar item
                        </Dialog.Title>
                        <Dialog.Description className="text-abyss-400! text-sm! m-0!">
                            Altere os dados de{' '}
                            <span className="text-abyss-50 font-medium">
                                {editItem?.name}
                            </span>
                            .
                        </Dialog.Description>
                    </div>

                    <div className="flex flex-col gap-16">
                        <div className="flex flex-col gap-6">
                            <label className="text-abyss-300 text-xs font-medium uppercase tracking-wide">
                                Nome <span className="text-red-500">*</span>
                            </label>
                            <input
                                className={inputClass}
                                placeholder="ex: MacBook Pro M3"
                                value={editForm.name}
                                onChange={e =>
                                    setEditForm(f => ({
                                        ...f,
                                        name: e.target.value,
                                    }))
                                }
                            />
                        </div>

                        <div className="flex flex-col gap-6">
                            <label className="text-abyss-300 text-xs font-medium uppercase tracking-wide">
                                Custo (R$){' '}
                                <span className="text-red-500">*</span>
                            </label>
                            <input
                                className={inputClass}
                                type="number"
                                min="0"
                                step="0.01"
                                placeholder="0,00"
                                value={editForm.cost}
                                onChange={e =>
                                    setEditForm(f => ({
                                        ...f,
                                        cost: e.target.value,
                                    }))
                                }
                            />
                        </div>

                        <div className="flex gap-16">
                            <div className="flex flex-col gap-6 flex-1">
                                <label className="text-abyss-300 text-xs font-medium uppercase tracking-wide">
                                    Prioridade
                                </label>
                                <select
                                    className={inputClass}
                                    value={editForm.priority}
                                    onChange={e =>
                                        setEditForm(f => ({
                                            ...f,
                                            priority: e.target.value as
                                                | WishListItem['priority']
                                                | '',
                                        }))
                                    }>
                                    <option value="">— sem prioridade</option>
                                    <option value="baixa">Baixa</option>
                                    <option value="media">Média</option>
                                    <option value="alta">Alta</option>
                                </select>
                            </div>

                            <div className="flex flex-col gap-6 flex-1">
                                <label className="text-abyss-300 text-xs font-medium uppercase tracking-wide">
                                    Data alvo
                                </label>
                                <input
                                    className={inputClass}
                                    type="date"
                                    value={editForm.targetDate}
                                    onChange={e =>
                                        setEditForm(f => ({
                                            ...f,
                                            targetDate: e.target.value,
                                        }))
                                    }
                                />
                            </div>
                        </div>
                    </div>

                    <div className="flex gap-12 justify-end items-center pt-8 border-t border-abyss-700">
                        <Dialog.Close>
                            <Button variant="soft" color="gray">
                                Cancelar
                            </Button>
                        </Dialog.Close>
                        <Button
                            variant="solid"
                            disabled={!editForm.name.trim() || !editForm.cost}
                            onClick={handleSaveEdit}>
                            Salvar
                        </Button>
                    </div>
                </Dialog.Content>
            </Dialog.Root>

            {/* Transaction dialog */}
            <Dialog.Root
                open={!!modalItem}
                onOpenChange={open => {
                    if (!open) setModalItem(null);
                }}>
                <Dialog.Content className="bg-abyss-900! border! border-abyss-700! rounded-2xl p-32! flex flex-col gap-12 max-w-100 w-full">
                    <div className="flex flex-col gap-4">
                        <Dialog.Title className="text-xl! text-abyss-50! font-medium! m-0!">
                            Registrar transação?
                        </Dialog.Title>
                        <Dialog.Description className="text-abyss-400! text-sm! m-0!">
                            Deseja registrar a compra de{' '}
                            <span className="text-abyss-50 font-medium">
                                {modalItem?.name}
                            </span>{' '}
                            no valor de{' '}
                            <span className="text-abyss-50 font-medium">
                                {currencyFormatter(modalItem?.cost ?? 0)}
                            </span>{' '}
                            no histórico de transações?
                        </Dialog.Description>
                    </div>
                    <div className="flex gap-12 justify-end pt-16 border-t border-abyss-700">
                        <Dialog.Close>
                            <Button variant="ghost" color="gray">
                                Cancelar
                            </Button>
                        </Dialog.Close>
                        <Button
                            variant="ghost"
                            color="gray"
                            onClick={handleSkipTransaction}>
                            Não registrar
                        </Button>
                        <Button
                            variant="solid"
                            onClick={handleConfirmTransaction}>
                            Sim, registrar
                        </Button>
                    </div>
                </Dialog.Content>
            </Dialog.Root>

            <Dialog.Root
                open={!!deleteItem}
                onOpenChange={open => {
                    if (!open) setDeleteItem(null);
                }}>
                <Dialog.Content className="bg-abyss-900! border! border-abyss-700! rounded-2xl p-32! flex flex-col gap-12 max-w-100 w-full">
                    <div className="flex flex-col gap-4">
                        <Dialog.Title className="text-xl! text-abyss-50! font-medium! m-0!">
                            Excluir item?
                        </Dialog.Title>
                        <Dialog.Description className="text-abyss-400! text-sm! m-0!">
                            Tem certeza que deseja remover{' '}
                            <span className="text-abyss-50 font-medium">
                                {deleteItem?.name}
                            </span>{' '}
                            da sua lista?
                        </Dialog.Description>
                    </div>
                    <div className="flex gap-12 justify-end pt-16 border-t border-abyss-700">
                        <Dialog.Close>
                            <Button variant="ghost" color="gray">
                                Cancelar
                            </Button>
                        </Dialog.Close>
                        <Button variant="solid" onClick={handleConfirmDelete}>
                            Excluir
                        </Button>
                    </div>
                </Dialog.Content>
            </Dialog.Root>
        </div>
    );
}

interface WishListRowProps {
    item: WishListItem;
    onCheck: () => void;
    onDelete: () => void;
    onEdit: () => void;
}

function WishListRow({ item, onCheck, onDelete, onEdit }: WishListRowProps) {
    return (
        <li className="flex items-center justify-between border border-abyss-700 rounded-xl px-16 py-12 bg-abyss-900 gap-16">
            <div className="flex items-center gap-12 flex-1">
                <input
                    type="checkbox"
                    checked={item.isChecked}
                    onChange={onCheck}
                    disabled={item.isChecked}
                    className="accent-indigo-500 w-16 h-16 cursor-pointer disabled:cursor-default"
                />
                <div className="flex flex-col gap-4">
                    <span
                        className={`text-abyss-50 font-medium ${item.isChecked ? 'line-through text-abyss-500' : ''}`}>
                        {item.name}
                    </span>
                    <div className="flex items-center gap-8">
                        <span className="text-abyss-300 text-sm">
                            {currencyFormatter(item.cost)}
                        </span>
                        {item.priority && (
                            <span
                                className={`text-xs border rounded-md px-6 py-2 ${priorityStyle[item.priority]}`}>
                                {item.priority}
                            </span>
                        )}
                        {item.targetDate && (
                            <span className="text-abyss-500 text-xs">
                                até {item.targetDate}
                            </span>
                        )}
                    </div>
                </div>
            </div>
            <div className="flex gap-12">
                <Button variant="ghost" title="Editar" onClick={onEdit}>
                    <Edit size={20} />
                </Button>
                <Button variant="ghost" title="Excluir" onClick={onDelete}>
                    <Trash2 size={20} />
                </Button>
            </div>
        </li>
    );
}
