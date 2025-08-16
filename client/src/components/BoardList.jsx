import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';

const BoardList = ({ token }) => {
  const [boards, setBoards] = useState([]);
  const [newBoardName, setNewBoardName] = useState('');
  const [editingBoard, setEditingBoard] = useState(null);
  const [updatedName, setUpdatedName] = useState('');

  useEffect(() => {
    const fetchBoards = async () => {
      try {
        const res = await axios.get('http://localhost:5001/api/boards');
        setBoards(res.data);
      } catch (err) {
        console.error("Error fetching boards:", err);
      }
    };
    if (token) fetchBoards();
  }, [token]);

  const handleCreateBoard = async (e) => {
    e.preventDefault();
    try {
      const body = { name: newBoardName };
      const res = await axios.post('http://localhost:5001/api/boards', body);
      setBoards([...boards, res.data]);
      setNewBoardName('');
    } catch (err) {
      console.error("Error creating board:", err);
    }
  };

  const handleDelete = async (boardId) => {
    try {
      await axios.delete(`http://localhost:5001/api/boards/${boardId}`);
      setBoards(boards.filter(board => board.id !== boardId));
    } catch (err) {
      console.error("Error deleting board:", err);
    }
  };

  const handleEditClick = (board) => {
    setEditingBoard(board);
    setUpdatedName(board.name);
  };

  const handleUpdateSubmit = async (e, boardId) => {
    e.preventDefault();
    try {
      const body = { name: updatedName };
      const res = await axios.put(`http://localhost:5001/api/boards/${boardId}`, body);
      setBoards(boards.map(board => (board.id === boardId ? res.data : board)));
      setEditingBoard(null);
      setUpdatedName('');
    } catch (err) {
      console.error("Error updating board", err);
    }
  };

  return (
    <div>
      <form onSubmit={handleCreateBoard} className="flex gap-4 mb-6">
        <input
          type="text"
          placeholder="New Board Name"
          value={newBoardName}
          onChange={(e) => setNewBoardName(e.target.value)}
          required
          className="flex-grow px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
        />
        <button type="submit" className="px-4 py-2 font-bold text-white bg-indigo-600 rounded-md hover:bg-indigo-700">
          Create Board
        </button>
      </form>
      
      <h3 className="text-2xl font-bold mb-4">Your Boards</h3>
      <ul className="space-y-4">
        {boards.map(board => (
          <li key={board.id} className="p-4 bg-white rounded-lg shadow-md flex justify-between items-center">
            {editingBoard && editingBoard.id === board.id ? (
              <form onSubmit={(e) => handleUpdateSubmit(e, board.id)} className="flex-grow flex gap-4 items-center">
                <input
                  type="text"
                  value={updatedName}
                  onChange={(e) => setUpdatedName(e.target.value)}
                  className="flex-grow px-3 py-2 border border-gray-300 rounded-md"
                />
                <button type="submit" className="px-4 py-2 text-white bg-green-600 rounded-md hover:bg-green-700">Save</button>
                <button type="button" onClick={() => setEditingBoard(null)} className="px-4 py-2 bg-gray-200 rounded-md hover:bg-gray-300">Cancel</button>
              </form>
            ) : (
              <>
                <Link to={`/board/${board.id}`} className="font-bold text-lg text-indigo-700 hover:underline">
                  {board.name}
                </Link>
                <div className="flex gap-4">
                  <button onClick={() => handleEditClick(board)} className="px-4 py-2 bg-yellow-500 text-white rounded-md hover:bg-yellow-600">
                    Edit
                  </button>
                  <button onClick={() => handleDelete(board.id)} className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700">
                    Delete
                  </button>
                </div>
              </>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
};

export default BoardList;