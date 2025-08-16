import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';

const BoardList = ({ token }) => {
  const [boards, setBoards] = useState([]);
  const [newBoardName, setNewBoardName] = useState('');
  const [isPublic, setIsPublic] = useState(false);
  const [editingBoard, setEditingBoard] = useState(null);
  const [updatedName, setUpdatedName] = useState('');
  const [updatedIsPublic, setUpdatedIsPublic] = useState(false);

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
      const body = { name: newBoardName, is_public: isPublic };
      const res = await axios.post('http://localhost:5001/api/boards', body);
      setBoards([...boards, res.data]);
      setNewBoardName('');
      setIsPublic(false);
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
    setUpdatedIsPublic(board.is_public);
  };

  const handleUpdateSubmit = async (e, boardId) => {
    e.preventDefault();
    try {
      const body = { name: updatedName, is_public: updatedIsPublic };
      const res = await axios.put(`http://localhost:5001/api/boards/${boardId}`, body);
      setBoards(boards.map(board => (board.id === boardId ? res.data : board)));
      setEditingBoard(null);
    } catch (err) {
      console.error("Error updating board", err);
    }
  };
  
  const handleShare = (boardId) => {
    const url = `${window.location.origin}/public/board/${boardId}`;
    navigator.clipboard.writeText(url);
    alert(`Copied to clipboard: ${url}`);
  };

  return (
    <div>
      <form onSubmit={handleCreateBoard} className="flex flex-col gap-4 mb-6 p-4 border rounded-lg bg-white shadow-sm">
        <input
          type="text"
          placeholder="New Board Name"
          value={newBoardName}
          onChange={(e) => setNewBoardName(e.target.value)}
          required
          className="flex-grow px-3 py-2 border border-gray-300 rounded-md"
        />
        <div className="flex items-center">
          <input 
            type="checkbox" 
            id="isPublic"
            checked={isPublic}
            onChange={(e) => setIsPublic(e.target.checked)}
            className="h-4 w-4 text-indigo-600 border-gray-300 rounded"
          />
          <label htmlFor="isPublic" className="ml-2 block text-sm text-gray-900">
            Make this board public
          </label>
        </div>
        <button type="submit" className="px-4 py-2 font-bold text-white bg-indigo-600 rounded-md">
          Create Board
        </button>
      </form>
      
      <h3 className="text-2xl font-bold mb-4">Your Boards</h3>
      <ul className="space-y-4">
        {boards.map(board => (
          <li key={board.id} className="p-4 bg-white rounded-lg shadow-md">
            {editingBoard && editingBoard.id === board.id ? (
              <form onSubmit={(e) => handleUpdateSubmit(e, board.id)} className="space-y-4">
                <input
                  type="text"
                  value={updatedName}
                  onChange={(e) => setUpdatedName(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                />
                <div className="flex items-center">
                  <input 
                    type="checkbox" 
                    id={`updateIsPublic-${board.id}`}
                    checked={updatedIsPublic}
                    onChange={(e) => setUpdatedIsPublic(e.target.checked)}
                    className="h-4 w-4 text-indigo-600 border-gray-300 rounded"
                  />
                  <label htmlFor={`updateIsPublic-${board.id}`} className="ml-2 block text-sm text-gray-900">
                    Make this board public
                  </label>
                </div>
                <div className="flex gap-4">
                  <button type="submit" className="px-4 py-2 text-white bg-green-600 rounded-md hover:bg-green-700">Save</button>
                  <button type="button" onClick={() => setEditingBoard(null)} className="px-4 py-2 bg-gray-200 rounded-md hover:bg-gray-300">Cancel</button>
                </div>
              </form>
            ) : (
              <div className="flex justify-between items-center">
                <div>
                  <Link to={`/board/${board.id}`} className="font-bold text-lg text-indigo-700 hover:underline">
                    {board.name}
                  </Link>
                  <span className={`ml-4 text-xs font-semibold px-2 py-1 rounded-full ${board.is_public ? 'bg-green-200 text-green-800' : 'bg-red-200 text-red-800'}`}>
                    {board.is_public ? 'Public' : 'Private'}
                  </span>
                </div>
                <div className="flex gap-4">
                   {board.is_public && (
                    <button 
                      onClick={() => handleShare(board.id)} 
                      className="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600"
                    >
                      Share
                    </button>
                  )}
                  <button onClick={() => handleEditClick(board)} className="px-4 py-2 bg-yellow-500 text-white rounded-md hover:bg-yellow-600">
                    Edit
                  </button>
                  <button onClick={() => handleDelete(board.id)} className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700">
                    Delete
                  </button>
                </div>
              </div>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
};

export default BoardList;