import React, { useState } from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { useDroppable } from '@dnd-kit/core';
import { CSS } from '@dnd-kit/utilities';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import Card from './Card';
import InputContainer from './InputContainer';

export default function List({ list, cards, onAddCard, onDeleteList, onDeleteCard, onUpdateTitle }) {
    const [isEditingTitle, setIsEditingTitle] = useState(false);
    const [title, setTitle] = useState(list.title);
    const [isAddingCard, setIsAddingCard] = useState(false);

    const {
        attributes,
        listeners,
        setNodeRef,
        transform,
        transition,
        isDragging,
    } = useSortable({
        id: list.id,
        data: {
            type: 'List',
            list,
        },
    });

    const { setNodeRef: setDroppableRef } = useDroppable({
        id: list.id + '-droppable',
        data: {
            type: 'ListDroppable',
            list
        }
    });

    const style = {
        transform: CSS.Translate.toString(transform),
        transition,
        opacity: isDragging ? 0.5 : 1,
    };

    const handleTitleBlur = () => {
        setIsEditingTitle(false);
        if (title !== list.title) {
            onUpdateTitle(list.id, title);
        }
    }

    return (
        <div
            ref={setNodeRef}
            style={style}
            className="list-wrapper"
        >
            <div className="list-content" {...attributes} {...listeners}>
                <div className="list-header">
                    {isEditingTitle ? (
                        <input
                            autoFocus
                            className="list-title-input"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            onBlur={handleTitleBlur}
                            onKeyDown={(e) => {
                                if (e.key === 'Enter') handleTitleBlur();
                                e.stopPropagation();
                            }}
                        />
                    ) : (
                        <h3 className="list-title" onClick={() => setIsEditingTitle(true)}>
                            {list.title}
                        </h3>
                    )}
                    <button className="delete-list-btn" onClick={() => {
                        if (confirm('Sei sicuro di voler eliminare questa lista?')) {
                            onDeleteList(list.id);
                        }
                    }}>
                        &times;
                    </button>
                </div>

                <div className="list-cards" ref={setDroppableRef}>
                    <SortableContext items={cards.map(c => c.id)} strategy={verticalListSortingStrategy}>
                        {cards.map((card) => (
                            <Card
                                key={card.id}
                                card={card}
                                listId={list.id}
                                onDelete={onDeleteCard}
                            />
                        ))}
                    </SortableContext>
                </div>

                {isAddingCard ? (
                    <InputContainer
                        type="card"
                        onAdd={(title) => onAddCard(list.id, title)}
                        onClose={() => setIsAddingCard(false)}
                    />
                ) : (
                    <button className="add-card-btn" onClick={() => setIsAddingCard(true)}>
                        + Aggiungi una card
                    </button>
                )}
            </div>
            <style>{`
        .list-wrapper {
            width: 272px;
            margin: 0 4px;
            height: 100%;
            box-sizing: border-box;
            display: inline-block;
            vertical-align: top;
            white-space: nowrap;
        }
        .list-content {
            background-color: #ebecf0;
            border-radius: 3px;
            box-sizing: border-box;
            display: flex;
            flex-direction: column;
            max-height: 100%;
            position: relative;
            white-space: normal;
        }
        .list-header {
            flex: 0 0 auto;
            padding: 10px 8px;
            position: relative;
            min-height: 20px;
            display: flex;
            justify-content: space-between;
            align-items: center;
            cursor: grab;
        }
        .list-title {
            font-weight: 600;
            font-size: 14px;
            padding: 4px 8px;
            margin: 0;
            cursor: pointer;
            width: 100%;
        }
        .list-title-input {
            font-weight: 600;
            font-size: 14px;
            padding: 4px 8px;
            margin: 0;
            width: 100%;
            border: 2px solid #0079bf;
            border-radius: 3px;
        }
        .delete-list-btn {
            background: transparent;
            color: #6b778c;
            font-size: 20px;
            padding: 4px;
            border-radius: 3px;
        }
        .delete-list-btn:hover {
            background-color: rgba(9,30,66,.08);
            color: #172b4d;
        }
        .list-cards {
            flex: 1 1 auto;
            margin-bottom: 0;
            overflow-y: auto;
            overflow-x: hidden;
            margin: 0 4px;
            padding: 0 4px;
            min-height: 100px;
        }
        .add-card-btn {
            border-radius: 3px;
            color: #5e6c84;
            display: block;
            flex: 0 0 auto;
            margin: 2px 0 8px 8px;
            padding: 4px 8px;
            text-decoration: none;
            user-select: none;
            text-align: left;
            width: calc(100% - 16px);
        }
        .add-card-btn:hover {
            background-color: rgba(9,30,66,.08);
            color: #172b4d;
        }
      `}</style>
        </div>
    );
}
