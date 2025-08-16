import React, { useState } from 'react';
import axios from 'axios';
import { SortableContext, verticalListSortingStrategy, useSortable } from '@dnd-kit/sortable';
import { useDroppable } from '@dnd-kit/core';
import { CSS } from '@dnd-kit/utilities';
import CardComponent from './CardComponent';

const ListComponent = ({ list, cards, token, onDeleteList, onCardCreated, onCardDeleted }) => {
  const [newCardContent, setNewCardContent] = useState('');
  
  const { setNodeRef: setDroppableNodeRef } = useDroppable({ id: list.id, data: { type: 'List', list: list } });

  const {
    attributes,
    listeners,
    setNodeRef: setSortableNodeRef,
    transform,
    transition,
  } = useSortable({ 
    id: list.id,
    data: { type: 'List', list: list }
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };
  
  const setNodeRef = (node) => {
    setDroppableNodeRef(node);
    setSortableNodeRef(node);
  };

  const handleCreateCard = async (e) => {
    e.preventDefault();
    try {
        const body = { content: newCardContent };
        const res = await axios.post(`http://localhost:5001/api/lists/${list.id}/cards`, body);
        onCardCreated(list.id, res.data);
        setNewCardContent('');
    } catch (err) {
        console.error('Error creating card', err);
    }
  };

  return (
    <div ref={setNodeRef} style={style} className="bg-gray-100 rounded-lg shadow-md p-4 w-72 flex-shrink-0">
      <div className="flex justify-between items-center mb-4" {...attributes} {...listeners}>
        <h4 className="font-bold">{list.title}</h4>
        <button onClick={() => onDeleteList(list.id)} className="text-gray-500 hover:text-red-600 font-bold">X</button>
      </div>
      <SortableContext items={cards.map(c => c.id)} strategy={verticalListSortingStrategy}>
        <ul className="space-y-3">
          {cards.map(card => (
            <CardComponent key={card.id} card={card} onDeleteCard={() => onCardDeleted(list.id, card.id)} />
          ))}
        </ul>
      </SortableContext>
      <form onSubmit={handleCreateCard} className="mt-4">
        <input
          type="text"
          placeholder="New Card"
          value={newCardContent}
          onChange={(e) => setNewCardContent(e.target.value)}
          required
          className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm text-sm"
        />
        <button type="submit" className="w-full mt-2 px-4 py-2 text-sm font-bold text-white bg-green-600 rounded-md hover:bg-green-700">Add Card</button>
      </form>
    </div>
  );
};

export default ListComponent;