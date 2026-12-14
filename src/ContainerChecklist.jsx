import { useState, useEffect, useCallback, useRef } from 'react';
import { ChecklistChild } from './ChecklistChild.jsx';
import { AddCard } from './AddCard.jsx';
import './Task.css';
import PropTypes from 'prop-types';
import { v4 as uuidv4 } from 'uuid'; // Para generar IDs únicos

export function ContainerChecklist({ checklistdata, deleteItem, onUpdateChecklist }) {
    const [checklist, setChecklist] = useState({ name: '', items: [] });
    const [showAddTask, setShowAddTask] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [newItemName, setNewItemName] = useState('');
    const textareaRef = useRef(null); // Usar una referencia para el campo de texto

    useEffect(() => {
        if (checklistdata) {
            setChecklist(checklistdata);
        }
    }, [checklistdata]);

    // Cambiar el nombre de la checklist y manejar el fin de la edición
    const handleChecklistNameChange = useCallback((e) => {
        const updatedChecklist = { ...checklist, name: e.target.value };
        setChecklist(updatedChecklist);
        onUpdateChecklist(updatedChecklist);
    }, [checklist, onUpdateChecklist]);

    const handleBlurOrEnter = useCallback((e) => {
        if (e.type === 'blur' || e.key === 'Enter') {
            e.preventDefault();
            setIsEditing(false);
            // Si es necesario, aquí puedes disparar alguna función para guardar el nombre al terminar de editar
        }
    }, []);

    const handleAddTask = useCallback(() => {
        if (newItemName.trim()) {
            const updatedChecklist = {
                ...checklist,
                items: [
                    ...checklist.items,
                    {
                        id: uuidv4(), // Usar un ID único
                        text: newItemName.trim(),
                        checked: false
                    }
                ]
            };
            setChecklist(updatedChecklist);
            setNewItemName('');
            setShowAddTask(false);
            onUpdateChecklist(updatedChecklist);
        }
    }, [newItemName, checklist, onUpdateChecklist]);

    const handleToggleCheck = useCallback((index) => {
        const updatedItems = checklist.items.map((item, i) =>
            i === index ? { ...item, checked: !item.checked } : item
        );

        const updatedChecklist = { ...checklist, items: updatedItems };
        setChecklist(updatedChecklist);
        onUpdateChecklist(updatedChecklist);
    }, [checklist, onUpdateChecklist]);

    const handleCancelAddTask = useCallback(() => {
        setNewItemName('');
        setShowAddTask(false);
    }, []);
    
    const handleDeleteItem = useCallback((index) => {
        const updatedItems = checklist.items.filter((_, i) => i !== index);
        const updatedChecklist = { ...checklist, items: updatedItems };
        setChecklist(updatedChecklist);
        onUpdateChecklist(updatedChecklist);
    }, [checklist, onUpdateChecklist]);

    const handleUpdateItemName = useCallback((index, newName) => {
        const updatedItems = checklist.items.map((item, i) =>
            i === index ? { ...item, text: newName.trim() } : item
        );

        const updatedChecklist = { ...checklist, items: updatedItems };
        setChecklist(updatedChecklist);
        onUpdateChecklist(updatedChecklist);
    }, [checklist, onUpdateChecklist]);

    const completedTasks = checklist.items.filter(task => task.checked).length;
    const percentage = checklist.items.length > 0 ? (completedTasks * 100) / checklist.items.length : 0;

    const progressColor = percentage === 100 ? '#00c100' : '';

    const handleEdit = useCallback(() => {
        setIsEditing(true);
    }, []);

    // Enfocar automáticamente el textarea al empezar a editar
    useEffect(() => {
        if (isEditing && textareaRef.current) {
            textareaRef.current.focus();
        }
    }, [isEditing]);

    return (
        <div className="task-section">
            <hr />

            <div className="checklist-header">
                {isEditing ? (
                    <textarea
                        ref={textareaRef} // Asociar la referencia
                        value={checklist.name}
                        onChange={handleChecklistNameChange}
                        onBlur={handleBlurOrEnter} // Salir del modo edición al perder el foco
                        onKeyDown={handleBlurOrEnter} // Salir del modo edición al presionar Enter
                        className="checklist-name-textarea"
                    />
                ) : (
                    <h3 onDoubleClick={handleEdit}>{checklist.name}</h3>
                )}

                <button className="btn checklist-delete" onClick={deleteItem}>
                    <i className="fa-solid fa-trash"></i>
                </button>
            </div>

            <div className="checklist-charge">
                <span>{Math.round(percentage)}%</span>
                <div className="checklist-charge-base">
                    <div
                        className="checklist-charge-load"
                        style={{ width: `${percentage}%`, background: progressColor }}
                    ></div>
                </div>
            </div>

            <ul className="checklist-list">
                {checklist.items.map((checklistItem, index) => (
                    <ChecklistChild
                        key={checklistItem.id}
                        itemName={checklistItem.text}
                        checked={checklistItem.checked}
                        onToggle={() => handleToggleCheck(index)}
                        deleteItem={() => handleDeleteItem(index)}
                        onUpdateItemName={(newName) => handleUpdateItemName(index, newName)}
                    />
                ))}
            </ul>

            <AddCard
                showAddList={showAddTask}
                newListName={newItemName}
                onShowAddList={() => setShowAddTask(true)}
                onAddList={handleAddTask}
                onCancelAddList={handleCancelAddTask}
                onNewListNameChange={(e) => setNewItemName(e.target.value)}
                btnName="item"
            />
        </div>
    );
}

ContainerChecklist.propTypes = {
    checklistdata: PropTypes.object.isRequired,
    deleteItem: PropTypes.func.isRequired,
    onUpdateChecklist: PropTypes.func.isRequired,
};

export default ContainerChecklist;
