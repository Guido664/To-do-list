import { useState, useEffect } from 'react';
import { v4 as uuidv4 } from 'uuid';

const STORAGE_KEY = 'trello-clone-data';

const initialData = {
  lists: [
    {
      id: 'list-1',
      title: 'Da fare',
      cards: [],
    },
    {
      id: 'list-2',
      title: 'In lavorazione',
      cards: [],
    },
    {
      id: 'list-3',
      title: 'Fatto',
      cards: [],
    },
  ],
};

export const useStore = () => {
  const [data, setData] = useState(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : initialData;
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }, [data]);

  const addList = (title) => {
    const newList = {
      id: uuidv4(),
      title,
      cards: [],
    };
    setData((prev) => ({
      ...prev,
      lists: [...prev.lists, newList],
    }));
  };

  const addCard = (listId, title) => {
    const newCard = {
      id: uuidv4(),
      title,
    };
    setData((prev) => {
      const newLists = prev.lists.map((list) => {
        if (list.id === listId) {
          return { ...list, cards: [...list.cards, newCard] };
        }
        return list;
      });
      return { ...prev, lists: newLists };
    });
  };

  const updateListTitle = (listId, newTitle) => {
    setData((prev) => ({
      ...prev,
      lists: prev.lists.map((list) =>
        list.id === listId ? { ...list, title: newTitle } : list
      ),
    }));
  };

  const deleteList = (listId) => {
    setData((prev) => ({
      ...prev,
      lists: prev.lists.filter((list) => list.id !== listId)
    }))
  }

  const deleteCard = (listId, cardId) => {
    setData((prev) => ({
      ...prev,
      lists: prev.lists.map((list) => {
        if (list.id === listId) {
          return { ...list, cards: list.cards.filter(card => card.id !== cardId) }
        }
        return list;
      })
    }))
  }

  return {
    data,
    setData,
    addList,
    addCard,
    updateListTitle,
    deleteList,
    deleteCard,
    resetData: () => {
      localStorage.removeItem(STORAGE_KEY);
      setData(initialData);
    }
  };
};
