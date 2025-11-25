import React from 'react';
import './App.css';
import Board from './components/Board';
import { useStore } from './store';

function App() {
    const { resetData } = useStore();

    return (
        <div className="app">
            <header className="board-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span>Cose da fare</span>
                <button
                    onClick={() => {
                        if (confirm('Resettare tutti i dati?')) {
                            resetData();
                        }
                    }}
                    style={{
                        background: 'rgba(255,255,255,0.2)',
                        color: 'white',
                        border: 'none',
                        padding: '4px 8px',
                        borderRadius: '3px',
                        cursor: 'pointer',
                        fontSize: '14px'
                    }}
                >
                    Resetta Dati
                </button>
            </header>
            <div className="board-canvas">
                <Board />
            </div>
        </div>
    );
}

export default App;
