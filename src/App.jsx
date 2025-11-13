import React, { useState, useEffect } from 'react';
import './App.css';

// Bug 1: Missing unique key prop for list items
const TodoItem = ({ todo, onToggle, onDelete, onEdit }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(todo.title);
  const [editDescription, setEditDescription] = useState(todo.description);

  const handleSave = () => {
    // Bug 2: Not validating empty title
    onEdit(todo.id, editTitle, editDescription);
    setIsEditing(false);
  };

  const handleCancel = () => {
    setEditTitle(todo.title);
    setEditDescription(todo.description);
    setIsEditing(false);
  };

  return (
    <div className={`todo-item ${todo.completed ? 'completed' : ''}`}>
      {isEditing ? (
        <div className="edit-mode">
          <input
            type="text"
            value={editTitle}
            onChange={(e) => setEditTitle(e.target.value)}
            className="edit-input"
          />
          <textarea
            value={editDescription}
            onChange={(e) => setEditDescription(e.target.value)}
            className="edit-textarea"
          />
          <button onClick={handleSave} className="save-btn">Save</button>
          <button onClick={handleCancel} className="cancel-btn">Cancel</button>
        </div>
      ) : (
        <div className="view-mode">
          <input
            type="checkbox"
            checked={todo.completed}
            onChange={() => onToggle(todo.id)}
            className="todo-checkbox"
          />
          <div className="todo-content">
            <h3 className="todo-title">{todo.title}</h3>
            {todo.description && (
              <p className="todo-description">{todo.description}</p>
            )}
          </div>
          <div className="todo-actions">
            <button onClick={() => setIsEditing(true)} className="edit-btn">Edit</button>
            <button onClick={() => onDelete(todo.id)} className="delete-btn">Delete</button>
          </div>
        </div>
      )}
    </div>
  );
};

// Bug 3: Filter component doesn't maintain active state properly
const FilterButtons = ({ currentFilter, onFilterChange }) => {
  const filters = ['All', 'Active', 'Completed'];
  
  return (
    <div className="filter-buttons">
      {filters.map(filter => (
        <button
          key={filter}
          onClick={() => onFilterChange(filter)}
          className={`filter-btn ${currentFilter === filter ? 'active' : ''}`}
        >
          {filter}
        </button>
      ))}
    </div>
  );
};

function App() {
  const [todos, setTodos] = useState([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [filter, setFilter] = useState('All');

  // Bug 4: localStorage effect has missing dependency and incorrect initialization
  useEffect(() => {
    const savedTodos = localStorage.getItem('todos');
    if (savedTodos) {
      setTodos(JSON.parse(savedTodos));
    }
  }, []);

  // Bug 5: This effect causes infinite re-renders
  useEffect(() => {
    localStorage.setItem('todos', JSON.stringify(todos));
  });

  const addTodo = () => {
    // Bug 6: No validation for empty title and incorrect ID generation
    const newTodo = {
      id: todos.length + 1,
      title,
      description,
      completed: false,
      createdAt: new Date()
    };
    setTodos([...todos, newTodo]);
    setTitle('');
    setDescription('');
  };

  const toggleTodo = (id) => {
    setTodos(todos.map(todo => 
      todo.id === id ? { ...todo, completed: !todo.completed } : todo
    ));
  };

  const deleteTodo = (id) => {
    setTodos(todos.filter(todo => todo.id !== id));
  };

  const editTodo = (id, newTitle, newDescription) => {
    setTodos(todos.map(todo => 
      todo.id === id ? { ...todo, title: newTitle, description: newDescription } : todo
    ));
  };

  const getFilteredTodos = () => {
    switch (filter) {
      case 'Active':
        return todos.filter(todo => !todo.completed);
      case 'Completed':
        return todos.filter(todo => todo.completed);
      default:
        return todos;
    }
  };

  const filteredTodos = getFilteredTodos();

  return (
    <div className="App">
      <header className="App-header">
        <h1>Todo List</h1>
      </header>
      
      <div className="todo-form">
        <input
          type="text"
          placeholder="Todo title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="title-input"
        />
        <textarea
          placeholder="Todo description (optional)"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="description-input"
        />
        <button onClick={addTodo} className="add-btn">Add Todo</button>
      </div>

      <FilterButtons currentFilter={filter} onFilterChange={setFilter} />

      <div className="todo-list">
        {filteredTodos.map(todo => (
          // Bug 7: Missing key prop for list items
          <TodoItem
            todo={todo}
            onToggle={toggleTodo}
            onDelete={deleteTodo}
            onEdit={editTodo}
          />
        ))}
      </div>

      {/* Bug 8: Incorrect todo count display */}
      <div className="todo-stats">
        <p>Total: {todos.length} | Active: {todos.filter(t => !t.completed).length} | Completed: {todos.filter(t => t.completed).length}</p>
      </div>
    </div>
  );
}

export default App;