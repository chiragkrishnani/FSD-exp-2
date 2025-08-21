import React, { useState, useEffect, useReducer, useRef, useContext, useMemo, useCallback, useId, createContext } from 'react';
import './App.css'; 


const ThemeContext = createContext();


const todoReducer = (state, action) => {
    switch (action.type) {
        case 'ADD_TODO':
            return [...state, {
                id: action.id,
                text: action.text,
                completed: false,
                createdAt: new Date().toLocaleTimeString()
            }];
        case 'TOGGLE_TODO':
            return state.map(todo =>
                todo.id === action.id 
                    ? { ...todo, completed: !todo.completed }
                    : todo
            );
        case 'DELETE_TODO':
            return state.filter(todo => todo.id !== action.id);
        default:
            return state;
    }
};


const ThemeProvider = ({ children }) => {
    const [isDark, setIsDark] = useState(() => {
        const saved = localStorage.getItem('todo-theme');
        return saved ? JSON.parse(saved) : false;
    });

    useEffect(() => {
        localStorage.setItem('todo-theme', JSON.stringify(isDark));
        document.body.className = isDark ? 'dark-mode' : '';
    }, [isDark]);

    const toggleTheme = useCallback(() => {
        setIsDark(prev => !prev);
    }, []);

    const value = useMemo(() => ({
        isDark,
        toggleTheme
    }), [isDark, toggleTheme]);

    return (
        <ThemeContext.Provider value={value}>
            {children}
        </ThemeContext.Provider>
    );
};

const useTheme = () => {
    return useContext(ThemeContext);
};

const TodoItem = React.memo(({ todo, onToggle, onDelete }) => {
    const checkboxId = useId();
    
    return (
        <li className="todo-item">
            <input
                id={checkboxId}
                type="checkbox"
                checked={todo.completed}
                onChange={() => onToggle(todo.id)}
                className="todo-checkbox"
            />
            <span className={`todo-text ${todo.completed ? 'completed' : ''}`}>
                {todo.text}
            </span>
            <button
                onClick={() => onDelete(todo.id)}
                className="delete-button"
            >
                Delete
            </button>
        </li>
    );
});

const TodoList = () => {
    const [todos, dispatch] = useReducer(todoReducer, []);
    const [inputValue, setInputValue] = useState('');
    const inputRef = useRef(null);
    const theme = useTheme();

    useEffect(() => {
        const savedTodos = localStorage.getItem('simple-todos');
        if (savedTodos) {
            const parsedTodos = JSON.parse(savedTodos);
            parsedTodos.forEach(todo => {
                dispatch({ 
                    type: 'ADD_TODO', 
                    id: todo.id,
                    text: todo.text
                });
            });
        }
    }, []);

    useEffect(() => {
        localStorage.setItem('simple-todos', JSON.stringify(todos));
    }, [todos]);

    useEffect(() => {
        inputRef.current?.focus();
    }, []);

    const handleInputChange = useCallback((e) => {
        setInputValue(e.target.value);
    }, []);

    const handleAddTodo = useCallback((e) => {
        e.preventDefault();
        if (inputValue.trim()) {
            dispatch({ 
                type: 'ADD_TODO', 
                id: Date.now(),
                text: inputValue.trim()
            });
            setInputValue('');
            inputRef.current?.focus();
        }
    }, [inputValue]);

    const handleToggleComplete = useCallback((id) => {
        dispatch({ type: 'TOGGLE_TODO', id });
    }, []);

    const handleDeleteTodo = useCallback((id) => {
        dispatch({ type: 'DELETE_TODO', id });
    }, []);

    return (
        <div className="app-container">
            <div className="header">
                <h1>React Todo List</h1>
                <p>Built with all React hooks</p>
            </div>
            
            <div className="content">
                <button 
                    onClick={theme.toggleTheme}
                    className="theme-toggle"
                >
                    {theme.isDark ? '☀️ Light Mode' : '🌙 Dark Mode'}
                </button>

                <form onSubmit={handleAddTodo} className="todo-form">
                    <input
                        ref={inputRef}
                        type="text"
                        value={inputValue}
                        onChange={handleInputChange}
                        placeholder="What needs to be done?"
                        className="todo-input"
                    />
                    <button type="submit" className="add-button">
                        Add
                    </button>
                </form>

                <ul className="todo-list">
                    {todos.length === 0 ? (
                        <div className="empty-state">
                            <p>No tasks yet. Add your first task above!</p>
                        </div>
                    ) : (
                        todos.map((todo) => (
                            <TodoItem
                                key={todo.id}
                                todo={todo}
                                onToggle={handleToggleComplete}
                                onDelete={handleDeleteTodo}
                            />
                        ))
                    )}
                </ul>
            </div>
        </div>
    );
};

const App = () => {
    return (
        <ThemeProvider>
            <TodoList />
        </ThemeProvider>
    );
};

// Render the app
export default App;
