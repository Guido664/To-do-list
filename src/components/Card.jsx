import React from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

export default function Card({ card, listId, onDelete }) {
    const {
        attributes,
        listeners,
        setNodeRef,
        transform,
        transition,
        isDragging,
    } = useSortable({
        id: card.id,
        data: {
            type: 'Card',
            card,
            listId,
        },
    });

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
        opacity: isDragging ? 0.5 : 1,
    };

    return (
        <div
            ref={setNodeRef}
            style={style}
            {...attributes}
            {...listeners}
            className="card"
        >
            <div className="card-content">
                {card.title}
                <button className="delete-card-btn" onClick={(e) => {
                    e.stopPropagation(); // Prevent drag start
                    onDelete(listId, card.id);
                }}>
                    &times;
                </button>
            </div>
            <style>{`
        .card {
          background-color: #fff;
          border-radius: 3px;
          box-shadow: 0 1px 0 rgba(9,30,66,.25);
          cursor: pointer;
          display: block;
          margin-bottom: 8px;
          max-width: 300px;
          min-height: 20px;
          position: relative;
          text-decoration: none;
          z-index: 0;
        }
        .card:hover {
          background-color: #f4f5f7;
        }
        .card-content {
            padding: 6px 8px 2px;
            min-height: 32px;
            display: flex;
            justify-content: space-between;
            align-items: flex-start;
            word-wrap: break-word;
        }
        .delete-card-btn {
            opacity: 0;
            background: transparent;
            color: #6b778c;
            font-size: 16px;
            padding: 0 4px;
            border-radius: 3px;
        }
        .card:hover .delete-card-btn {
            opacity: 1;
        }
        .delete-card-btn:hover {
            background-color: rgba(9,30,66,.08);
            color: #172b4d;
        }
      `}</style>
        </div>
    );
}
