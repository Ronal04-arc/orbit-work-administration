import './Task.css';
import { useState, useEffect, useCallback, useRef } from 'react';
import { ContainerChecklist } from './ContainerChecklist.jsx';
import { AddCard } from './AddCard.jsx';
import { FilesContainer } from './FilesContainer.jsx';
import { BackgroundCard } from './BackgroundCard.jsx';
import { v4 as uuidv4 } from 'uuid';
import PropTypes from 'prop-types';

export function Task({ listId, task, visible, onClose, onUpdateTaskTitle, onUpdateTaskDescription, onUpdateChecklist, onUpdateTaskBackground,onDeleteTask }) {
    const [checklists, setChecklists] = useState([]);
    const [showAddList, setShowAddList] = useState(false);
    const [showCardBackground, setShowCardBackground] = useState(false);
    const [newItemName, setNewItemName] = useState('');
    const [newNameTask, setNewNameTask] = useState('');
    const [newDescription, setNewDescription] = useState('');
    const [backgroundColor, setBackgroundColor] = useState('#3f9ce9'); // Estado para el color de fondo
    const [isEditing, setIsEditing] = useState(false);
    const titleInputRef = useRef(null);

    // Efecto para inicializar los datos de la tarea, incluyendo el color de fondo
    useEffect(() => {
        if (task) {
            setNewNameTask(task.title || '');
            setNewDescription(task.description || '');
            setChecklists(task.checklists || []);
            setBackgroundColor(task.fondo || '#3f9ce9'); // Inicializamos el color de fondo
        }
    }, [task]);

    const handleTitleChange = useCallback((e) => {
        const updatedTitle = e.target.value;
        setNewNameTask(updatedTitle);
        if (updatedTitle.trim() !== task.title) {
            onUpdateTaskTitle(listId, task.id, updatedTitle);
        }
    }, [listId, task.id, task.title, onUpdateTaskTitle]);

    const handleDescriptionChange = useCallback((e) => {
        const updatedDescription = e.target.value;
        setNewDescription(updatedDescription);
        if (updatedDescription.trim() !== task.description) {
            onUpdateTaskDescription(listId, task.id, updatedDescription);
        }
    }, [listId, task.id, task.description, onUpdateTaskDescription]);

    const handleShowAddList = useCallback(() => setShowAddList(true), []);
    
    const handleShowBackground = useCallback(() => setShowCardBackground(true), []);

    const handleAddList = useCallback(() => {
        if (newItemName.trim()) {
            const updatedChecklists = [
                ...checklists,
                {
                    id: uuidv4(),
                    name: newItemName,
                    items: []
                }
            ];
            setChecklists(updatedChecklists);
            setNewItemName('');
            setShowAddList(false);
            onUpdateChecklist(listId, task.id, updatedChecklists);
        }
    }, [checklists, newItemName, onUpdateChecklist, listId, task.id]);

    const handleCancelAddList = useCallback(() => {
        setNewItemName('');
        setShowAddList(false);
    }, []);

    const handleUpdateChecklist = useCallback((updatedChecklist) => {
        const updatedChecklists = checklists.map((checklist) =>
            checklist.id === updatedChecklist.id ? updatedChecklist : checklist
        );
        setChecklists(updatedChecklists);
        onUpdateChecklist(listId, task.id, updatedChecklists);
    }, [checklists, onUpdateChecklist, listId, task.id]);

    const handleDeleteChecklist = useCallback((id) => {
        const updatedChecklists = checklists.filter((checklist) => checklist.id !== id);
        setChecklists(updatedChecklists);
        onUpdateChecklist(listId, task.id, updatedChecklists);
    }, [checklists, onUpdateChecklist, listId, task.id]);

    const handleEditTitle = useCallback(() => {
        setIsEditing(true);
    }, []);

    const handleBlurOrEnter = useCallback((e) => {
        if (e.type === 'blur' || e.key === 'Enter') {
            e.preventDefault();
            setIsEditing(false);
        }
    }, []);

    useEffect(() => {
        if (isEditing && titleInputRef.current) {
            titleInputRef.current.focus();
        }
    }, [isEditing]);

    // ---------------------------------------------------
    const handleBackgroundChange = useCallback((newColor) => {
        setBackgroundColor(newColor); // Actualizamos el color de fondo en el estado
        onUpdateTaskBackground(listId, task.id, newColor); // Enviamos el nuevo color al componente padre
    }, [listId, task.id, onUpdateTaskBackground]);

    // ---------------------------------------------------
    const handleDeleteTask = useCallback(() => {
        onDeleteTask(listId, task.id);
        onClose(); // Cierra el modal de la tarea después de eliminarla
    }, [onDeleteTask, listId, task.id, onClose]);
    

    if (!task) return null;

    return (
        <>
            <div className="task-wrapper" style={{ display: visible ? 'flex' : 'none' }}>
                <div className="task-overlay" onClick={onClose}></div>
                <div className="task-content">

                    <div className="task-container"
                        style={{ borderTop: `4rem solid ${backgroundColor}` }} // Usamos el color del estado
                    >

                        {isEditing ? (
                            <textarea
                                ref={titleInputRef}
                                className="task-title"
                                value={newNameTask}
                                onChange={handleTitleChange}
                                onBlur={handleBlurOrEnter}
                                onKeyDown={handleBlurOrEnter}
                            />
                        ) : (
                            <h2 onDoubleClick={handleEditTitle}>{newNameTask}</h2>
                        )}
                    <div className="task-controls">
                        <button className="btn task-button">
                            <span role="img" aria-label="Fecha">📅</span>
                            <span>Fecha</span>
                        </button>

                        <button className="btn task-button" onClick={handleShowBackground}>
                            <span role="img" aria-label="Fondo">🎨</span>
                            <span>Fondo</span>
                        </button>
                            {
                                showCardBackground && (
                                    <BackgroundCard  
                                        currentColor={backgroundColor} // Pasamos el color actual del estado
                                        onClose={() => setShowCardBackground(false)} 
                                        onChangeBackground={handleBackgroundChange} // Actualizamos el color de fondo
                                    />
                                )
                            }
                        <button className="btn task-button" onClick={handleShowAddList}>
                            <span role="img" aria-label="Lista">📝</span>
                            <span>Lista</span>
                        </button>

                        <button className="btn task-button" onClick={handleDeleteTask}>
                            <span role="img" aria-label="Etiqueta">🗑</span>
                            <span>Eliminar</span>
                        </button>
                    </div>

                    <div className="task-section">
                        <hr />
                        <h3>Descripción</h3>
                        <textarea 
                            className="task-description"
                            value={newDescription}
                            onChange={handleDescriptionChange}
                        />
                    </div>

                    {showAddList && (
                        <AddCard
                            showAddList={showAddList} 
                            newListName={newItemName} 
                            onShowAddList={handleShowAddList} 
                            onAddList={handleAddList} 
                            onCancelAddList={handleCancelAddList} 
                            onNewListNameChange={(e) => setNewItemName(e.target.value)}
                            btnName='item'
                        />
                    )}

                    {checklists.map((checklist) => (
                        <div key={checklist.id} className="task-section">
                            <ContainerChecklist 
                                checklistdata={checklist}
                                deleteItem={() => handleDeleteChecklist(checklist.id)}
                                onUpdateChecklist={(updatedChecklist) => handleUpdateChecklist(updatedChecklist)}
                            />
                        </div>
                    ))}

                    <FilesContainer />
                </div>
                </div>

            </div>
        </>
    );
}

Task.propTypes = {
    listId: PropTypes.string.isRequired,
    task: PropTypes.object,
    visible: PropTypes.bool.isRequired,
    onClose: PropTypes.func.isRequired,
    onUpdateTaskTitle: PropTypes.func.isRequired,
    onUpdateTaskDescription: PropTypes.func.isRequired,
    onUpdateChecklist: PropTypes.func.isRequired,
    onUpdateTaskBackground: PropTypes.func.isRequired,
    onDeleteTask: PropTypes.func.isRequired  // Nueva prop para eliminar la tarea

};

export default Task;
