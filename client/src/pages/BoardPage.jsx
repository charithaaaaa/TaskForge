import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import ListComponent from '../components/ListComponent';
import { DndContext, closestCorners } from '@dnd-kit/core';
import { arrayMove, SortableContext, horizontalListSortingStrategy } from '@dnd-kit/sortable';

const BoardPage = ({ token }) => {
  const { boardId } = useParams();
  const [lists, setLists] = useState([]);
  const [board, setBoard] = useState(null);
  const [newListTitle, setNewListTitle] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchBoardData = async () => {
      if (!token || !boardId) return;
      setIsLoading(true);
      try {
        const boardRes = await axios.get(`http://localhost:5001/api/boards/${boardId}`);
        setBoard(boardRes.data);
        const listsRes = await axios.get(`http://localhost:5001/api/boards/${boardId}/lists`);
        const listsWithCards = await Promise.all(
          listsRes.data.map(async (list) => {
            const cardsRes = await axios.get(`http://localhost:5001/api/lists/${list.id}/cards`);
            const sortedCards = cardsRes.data.sort((a, b) => a.position - b.position);
            return { ...list, cards: sortedCards || [] };
          })
        );
        listsWithCards.sort((a, b) => a.position - b.position);
        setLists(listsWithCards);
      } catch (err) {
        console.error('Error fetching data:', err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchBoardData();
  }, [boardId, token]);

  const handleCreateList = async (e) => {
    e.preventDefault();
    try {
      const body = { title: newListTitle };
      const res = await axios.post(`http://localhost:5001/api/boards/${boardId}/lists`, body);
      setLists([...lists, { ...res.data, cards: [] }]);
      setNewListTitle('');
    } catch (err) {
      console.error("Error creating list:", err);
    }
  };

  const handleDeleteList = async (listId) => {
    try {
      await axios.delete(`http://localhost:5001/api/lists/${listId}`);
      setLists(lists.filter(list => list.id !== listId));
    } catch (err) {
      console.error('Error deleting list', err);
    }
  };

  const handleCardCreated = (listId, newCard) => {
    setLists(lists.map(list => 
      list.id === listId ? { ...list, cards: [...list.cards, newCard] } : list
    ));
  };

  const handleCardDeleted = (listId, cardId) => {
    setLists(lists.map(list => 
      list.id === listId ? { ...list, cards: list.cards.filter(card => card.id !== cardId) } : list
    ));
  };
  
  const handleDragEnd = (event) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    let newLists = JSON.parse(JSON.stringify(lists));
    const activeType = active.data.current?.type;

    if (activeType === 'List') {
      const activeIndex = newLists.findIndex(l => l.id === active.id);
      const overIndex = newLists.findIndex(l => l.id === over.id);
      newLists = arrayMove(newLists, activeIndex, overIndex);
    }

    if (activeType === 'Card') {
        const activeList = newLists.find(list => list.cards.some(c => c.id === active.id));
        const overList = newLists.find(list => list.id === over.id || list.cards.some(c => c.id === over.id));
        if (!activeList || !overList) return;
        const activeCardIndex = activeList.cards.findIndex(c => c.id === active.id);
        const [movedCard] = activeList.cards.splice(activeCardIndex, 1);
        const overCardIndex = overList.cards.findIndex(c => c.id === over.id);
        overList.cards.splice(overCardIndex === -1 ? overList.cards.length : overCardIndex, 0, movedCard);
    }
    
    setLists(newLists);

    axios.put(`http://localhost:5001/api/boards/${boardId}/update-order`, { lists: newLists })
      .catch(err => {
        console.error("Failed to save board order:", err);
      });
  };

  if (isLoading) return <div>Loading board...</div>;

  return (
    <DndContext onDragEnd={handleDragEnd} collisionDetection={closestCorners}>
      <div className="p-8">
        <Link to="/dashboard" className="text-indigo-600 hover:underline mb-6 block">&larr; Back to Dashboard</Link>
        <h2 className="text-3xl font-bold mb-4">{board.name}</h2>
        <form onSubmit={handleCreateList} className="flex gap-4 mb-6">
          <input
            type="text"
            placeholder="New List Title"
            value={newListTitle}
            onChange={(e) => setNewListTitle(e.target.value)}
            required
            className="flex-grow px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
          />
          <button type="submit" className="px-4 py-2 font-bold text-white bg-indigo-600 rounded-md hover:bg-indigo-700">Create List</button>
        </form>
        <div className="flex gap-6 overflow-x-auto pb-4">
          <SortableContext items={lists.map(l => l.id)} strategy={horizontalListSortingStrategy}>
            {lists.map(list => (
              <ListComponent 
                key={list.id} 
                list={list}
                cards={list.cards}
                token={token} 
                onDeleteList={handleDeleteList}
                onCardCreated={handleCardCreated}
                onCardDeleted={handleCardDeleted}
              />
            ))}
          </SortableContext>
        </div>
      </div>
    </DndContext>
  );
};

export default BoardPage;