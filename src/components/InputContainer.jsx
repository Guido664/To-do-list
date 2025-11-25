import React, { useState } from 'react';

export default function InputContainer({ type, onAdd, onClose }) {
    const [title, setTitle] = useState('');

    const handleSubmit = () => {
        if (!title.trim()) return;
        onAdd(title);
        setTitle('');
        if (type === 'card') {
            // Keep open for cards to add multiple
        } else {
            onClose();
        }
    };

    const handleKeyDown = (e) => {
        if (e.key === 'Enter') {
            handleSubmit();
        }
        e.stopPropagation();
    }

    return (
        <div className="input-container">
            <div className="input-card">
                <input
                    autoFocus
                    type="text"
                    placeholder={type === 'card' ? "Inserisci titolo card..." : "Inserisci titolo lista..."}
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    onKeyDown={handleKeyDown}
                    className="input-text"
                />
            </div>
            <div className="input-controls">
                <button className="add-btn" onClick={handleSubmit}>
                    {type === 'card' ? 'Aggiungi Card' : 'Aggiungi Lista'}
                </button>
                <button className="close-btn" onClick={onClose}>
                    &times;
                </button>
            </div>
            <style>{`
        .input-container {
            background: #ebecf0;
            border-radius: 3px;
            padding: 4px;
        }
        .input-card {
            background: #fff;
            border-radius: 3px;
            box-shadow: 0 1px 0 rgba(9,30,66,.25);
            margin-bottom: 4px;
        }
        .input-text {
            width: 100%;
            border: none;
            padding: 8px 12px;
            border-radius: 3px;
            resize: none;
        }
        .input-controls {
            display: flex;
            align-items: center;
            gap: 4px;
        }
        .add-btn {
            background-color: #0079bf;
            color: #fff;
            padding: 6px 12px;
            border-radius: 3px;
            font-weight: bold;
        }
        .add-btn:hover {
            background-color: #026aa7;
        }
        .close-btn {
            font-size: 24px;
            color: #6b778c;
            padding: 0 8px;
            background: transparent;
        }
        .close-btn:hover {
            color: #172b4d;
        }
      `}</style>
        </div>
    );
}
