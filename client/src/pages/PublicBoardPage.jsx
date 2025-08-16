import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';

const PublicBoardPage = () => {
  const { boardId } = useParams();
  const [board, setBoard] = useState(null);
  const [lists, setLists] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchPublicBoardData = async () => {
      try {
        // Fetch the board details
        const boardRes = await axios.get(`http://localhost:5001/api/public-boards/${boardId}`);
        setBoard(boardRes.data);

        // Fetch the lists for this board
        const listsRes = await axios.get(`http://localhost:5001/api/public-boards/${boardId}/lists`);
        
        // For each list, fetch its cards
        const listsWithCards = await Promise.all(
          listsRes.data.map(async (list) => {
            const cardsRes = await axios.get(`http://localhost:5001/api/public-lists/${list.id}/cards`);
            return { ...list, cards: cardsRes.data || [] };
          })
        );
        setLists(listsWithCards);

      } catch (err) {
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchPublicBoardData();
  }, [boardId]);

  if (isLoading) return <div className="p-8">Loading...</div>;
  if (!board) return <div className="p-8">Board not found or is not public.</div>;

  return (
    <div className="p-4 md:p-8">
      <h2 className="text-3xl font-bold mb-4">{board.name}</h2>
      <div className="flex gap-6 overflow-x-auto pb-4">
        {lists.map(list => (
          <div key={list.id} className="bg-gray-100 rounded-lg shadow-md p-4 w-72 flex-shrink-0">
            <h4 className="font-bold mb-4">{list.title}</h4>
            <ul className="space-y-3">
              {list.cards.map(card => (
                <li key={card.id} className="bg-white p-3 rounded-md shadow">
                  <span>{card.content}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
};

export default PublicBoardPage;