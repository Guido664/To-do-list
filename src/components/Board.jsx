import React, { useState } from 'react';
import {
    DndContext,
    DragOverlay,
    closestCorners,
    KeyboardSensor,
    PointerSensor,
    useSensor,
    useSensors,
} from '@dnd-kit/core';
import {
    SortableContext,
    arrayMove,
    horizontalListSortingStrategy,
    sortableKeyboardCoordinates,
} from '@dnd-kit/sortable';
import List from './List';
import Card from './Card';
import InputContainer from './InputContainer';
import { useStore } from '../store';

export default function Board() {
    const { data, setData, addList, addCard, updateListTitle, deleteList, deleteCard } = useStore();
    const [activeId, setActiveId] = useState(null);
    const [activeDragType, setActiveDragType] = useState(null);
    const [activeItem, setActiveItem] = useState(null);
    const [isAddingList, setIsAddingList] = useState(false);

    const sensors = useSensors(
        useSensor(PointerSensor, {
            activationConstraint: {
                distance: 5, // Require 5px movement to start drag
            }
        }),
        useSensor(KeyboardSensor, {
            coordinateGetter: sortableKeyboardCoordinates,
        })
    );

    const findListId = (id) => {
        if (data.lists.find((list) => list.id === id)) {
            return id;
        }
        const listWithCard = data.lists.find((list) =>
            list.cards.some((card) => card.id === id)
        );
        return listWithCard?.id;
    };

    const handleDragStart = (event) => {
        const { active } = event;
        const { id } = active;
        setActiveId(id);
        setActiveDragType(active.data.current?.type);

        if (active.data.current?.type === 'List') {
            setActiveItem(active.data.current.list);
        } else {
            setActiveItem(active.data.current.card);
        }
    };

    const handleDragOver = (event) => {
        const { active, over } = event;
        if (!over) return;

        const { id: activeId } = active;
        const { id: overId } = over;

        // Find the containers
        const activeContainer = findListId(activeId);
        const overContainer = findListId(overId);

        if (
            !activeContainer ||
            !overContainer ||
            activeContainer === overContainer
        ) {
            return;
        }

        // Moving card to another list
        setData((prev) => {
            const activeListIndex = prev.lists.findIndex(
                (l) => l.id === activeContainer
            );
            const overListIndex = prev.lists.findIndex(
                (l) => l.id === overContainer
            );

            let newLists = [...prev.lists];
            const activeList = newLists[activeListIndex];
            const overList = newLists[overListIndex];

            const activeCardIndex = activeList.cards.findIndex(
                (c) => c.id === activeId
            );
            const overCardIndex = overList.cards.findIndex((c) => c.id === overId);

            let newIndex;
            if (overCardIndex >= 0) {
                // Dropped over another card
                newIndex = overCardIndex + (activeCardIndex < overCardIndex ? 0 : 0); // Logic simplified by dnd-kit usually
                // Actually, dnd-kit's arrayMove handles index, but here we are moving between lists
                // We need to insert at the new position
                // If over a card, insert relative to it
                // If over a list (empty or not), insert at end or specific logic?
                // Wait, findListId returns list ID even if over a card.
                // If overId is a list ID, it means we are over the list container itself (maybe empty)
            } else {
                // Dropped over the list container (e.g. empty list)
                newIndex = overList.cards.length + 1;
            }

            // Since we are in DragOver, we just want to move the item to the new list temporarily for visual feedback
            // But arrayMove is for same container.
            // Here we manually move.

            // Check if we are over a card or the list itself
            const isOverList = over.data.current?.type === 'List';

            const activeItems = activeList.cards;
            const overItems = overList.cards;

            const activeIndex = activeItems.findIndex(c => c.id === activeId);
            const overIndex = isOverList
                ? overItems.length + 1
                : overItems.findIndex(c => c.id === overId);

            let newOverIndex;
            if (isOverList) {
                newOverIndex = overItems.length + 1;
            } else {
                const isBelowOverItem =
                    over &&
                    active.rect.current.translated &&
                    active.rect.current.translated.top >
                    over.rect.top + over.rect.height;

                const modifier = isBelowOverItem ? 1 : 0;

                newOverIndex = overIndex >= 0 ? overIndex + modifier : overItems.length + 1;
            }

            // Remove from active
            const [movedCard] = activeList.cards.splice(activeIndex, 1);
            // Add to over
            overList.cards.splice(newOverIndex, 0, movedCard); // This might be buggy in DragOver if indices shift rapidly

            // Actually, standard dnd-kit example for multiple containers uses a different approach.
            // Let's stick to a simpler logic: just move it to the new list if container changes.

            return {
                ...prev,
                lists: newLists
            };
        });
    };

    // Re-implementing DragOver with a safer approach for multiple containers
    // The above mutation in DragOver is tricky.
    // Let's use the standard approach:
    // If container changes, we move the item to the new container in the state immediately (optimistic UI).
    // But we need to be careful not to flicker.

    // Actually, for simplicity in this task, let's just handle DragEnd for cross-list moves if possible,
    // OR use the proper strategy.
    // The proper strategy is:
    // 1. Identify active and over containers.
    // 2. If different, move item to over container at calculated index.

    // Let's rewrite handleDragOver to be cleaner.
    const handleDragOverClean = (event) => {
        const { active, over } = event;
        if (!over) return;
        if (active.data.current?.type === 'List') return;

        const { id: activeId } = active;
        const { id: overId } = over;

        setData((prev) => {
            const findContainer = (id, lists) => {
                if (lists.find(l => l.id === id)) return id;
                if (typeof id === 'string' && id.endsWith('-droppable')) {
                    const listId = id.replace('-droppable', '');
                    if (lists.find(l => l.id === listId)) return listId;
                }
                return lists.find(l => l.cards.some(c => c.id === id))?.id;
            };

            const activeContainer = findContainer(activeId, prev.lists);
            const overContainer = findContainer(overId, prev.lists);

            if (!activeContainer || !overContainer || activeContainer === overContainer) {
                return prev;
            }

            const activeItems = prev.lists.find(l => l.id === activeContainer).cards;
            const overItems = prev.lists.find(l => l.id === overContainer).cards;

            const activeIndex = activeItems.findIndex(c => c.id === activeId);
            const overIndex = overItems.findIndex(c => c.id === overId);

            let newIndex;
            if (overId === overContainer || (typeof overId === 'string' && overId.endsWith('-droppable'))) {
                // We are over the list container
                newIndex = overItems.length + 1;
            } else {
                const isBelowOverItem =
                    over &&
                    active.rect.current.translated &&
                    active.rect.current.translated.top >
                    over.rect.top + over.rect.height;

                const modifier = isBelowOverItem ? 1 : 0;
                newIndex = overIndex >= 0 ? overIndex + modifier : overItems.length + 1;
            }

            const newLists = prev.lists.map(list => {
                if (list.id === activeContainer) {
                    return {
                        ...list,
                        cards: list.cards.filter(c => c.id !== activeId)
                    };
                }
                if (list.id === overContainer) {
                    const newCards = [...list.cards];
                    const card = active.data.current?.card || activeItems[activeIndex];

                    if (!card) return list;

                    const insertIndex = Math.min(newIndex, newCards.length);
                    newCards.splice(insertIndex, 0, card);
                    return {
                        ...list,
                        cards: newCards
                    };
                }
                return list;
            });

            return { ...prev, lists: newLists };
        });
    };

    const handleDragEnd = (event) => {
        const { active, over } = event;
        const { id: activeId } = active;
        const { id: overId } = over;

        if (!over) {
            setActiveId(null);
            setActiveDragType(null);
            setActiveItem(null);
            return;
        }

        const activeContainer = findListId(activeId);
        const overContainer = findListId(overId);

        if (
            activeContainer &&
            overContainer &&
            activeContainer === overContainer
        ) {
            // Same container sorting
            const listIndex = data.lists.findIndex((l) => l.id === activeContainer);
            const list = data.lists[listIndex];

            const activeIndex = list.cards.findIndex((c) => c.id === activeId);
            const overIndex = list.cards.findIndex((c) => c.id === overId);

            if (activeIndex !== overIndex) {
                setData((prev) => {
                    const newLists = [...prev.lists];
                    newLists[listIndex] = {
                        ...list,
                        cards: arrayMove(list.cards, activeIndex, overIndex)
                    };
                    return { ...prev, lists: newLists };
                });
            }
        } else if (active.data.current?.type === 'List' && over.data.current?.type === 'List') {
            // Sorting lists
            const activeIndex = data.lists.findIndex((l) => l.id === activeId);
            const overIndex = data.lists.findIndex((l) => l.id === overId);

            if (activeIndex !== overIndex) {
                setData((prev) => ({
                    ...prev,
                    lists: arrayMove(prev.lists, activeIndex, overIndex)
                }));
            }
        }

        setActiveId(null);
        setActiveDragType(null);
        setActiveItem(null);
    };

    return (
        <DndContext
            sensors={sensors}
            collisionDetection={closestCorners}
            onDragStart={handleDragStart}
            onDragOver={handleDragOverClean}
            onDragEnd={handleDragEnd}
        >
            <div className="board">
                <SortableContext
                    items={data.lists.map((l) => l.id)}
                    strategy={horizontalListSortingStrategy}
                >
                    {data.lists.map((list) => (
                        <List
                            key={list.id}
                            list={list}
                            cards={list.cards}
                            onAddCard={addCard}
                            onDeleteList={deleteList}
                            onDeleteCard={deleteCard}
                            onUpdateTitle={updateListTitle}
                        />
                    ))}
                </SortableContext>

                <div className="add-list-wrapper">
                    {isAddingList ? (
                        <InputContainer
                            type="list"
                            onAdd={(title) => {
                                addList(title);
                                setIsAddingList(false);
                            }}
                            onClose={() => setIsAddingList(false)}
                        />
                    ) : (
                        <button className="add-list-btn" onClick={() => setIsAddingList(true)}>
                            + Aggiungi un'altra lista
                        </button>
                    )}
                </div>
            </div>
            <DragOverlay>
                {activeId && activeDragType === 'List' && (
                    <List
                        list={activeItem}
                        cards={activeItem.cards}
                        onAddCard={() => { }}
                        onDeleteList={() => { }}
                        onDeleteCard={() => { }}
                        onUpdateTitle={() => { }}
                    />
                )}
                {activeId && activeDragType === 'Card' && (
                    <Card card={activeItem} listId={findListId(activeId)} onDelete={() => { }} />
                )}
            </DragOverlay>
            <style>{`
        .board {
            display: flex;
            align-items: flex-start;
            height: 100%;
            white-space: nowrap;
        }
        .add-list-wrapper {
            width: 272px;
            margin: 0 4px;
            flex: 0 0 auto;
        }
        .add-list-btn {
            background-color: rgba(255, 255, 255, 0.24);
            border-radius: 3px;
            color: #fff;
            cursor: pointer;
            display: block;
            font-weight: 600;
            padding: 10px 12px;
            text-decoration: none;
            width: 100%;
            text-align: left;
            transition: background 85ms ease-in, opacity 40ms ease-in, border-color 85ms ease-in;
        }
        .add-list-btn:hover {
            background-color: rgba(255, 255, 255, 0.32);
        }
      `}</style>
        </DndContext>
    );
}
