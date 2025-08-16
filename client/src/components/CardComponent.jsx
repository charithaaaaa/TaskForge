import React from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

const CardComponent = ({ card, onDeleteCard }) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
  } = useSortable({ 
    id: card.id, 
    data: { type: 'Card', card: card }
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <li
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className="bg-white p-3 rounded-md shadow flex justify-between items-center"
    >
      <span>{card.content}</span>
      <button onClick={onDeleteCard} className="text-gray-400 hover:text-red-500">x</button>
    </li>
  );
};

export default CardComponent;