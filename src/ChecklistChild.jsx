import { useState } from 'react';
import './Task.css';
import PropTypes from 'prop-types';

export function ChecklistChild({ itemName, checked, onToggle, deleteItem, onUpdateItemName }) {
    const [isEditing, setIsEditing] = useState(false);
    const [newName, setNewName] = useState(itemName);

    const textClass = checked ? 'list-child-text line' : 'list-child-text';

    const handleEdit = () => {
        setIsEditing(true);
    };

    const handleBlur = () => {
        if (newName.trim() && newName !== itemName) {
            onUpdateItemName(newName);
        }
        setIsEditing(false);
    };

    const handleKeyDown = (e) => {
        if (e.key === 'Enter') {
            e.preventDefault(); // Evita el salto de línea
            handleBlur();
        }
    };

    return (
        <li className='list-child-container'>
            <div className='list-child-div'>
                <span className='list-child-span' onClick={onToggle}>
                    <i className="fa-solid fa-check" style={{ display: checked ? 'block' : 'none' }}></i>
                </span>
                
                {isEditing ? (
                    <textarea
                        className='list-child-textarea'
                        value={newName}
                        onChange={(e) => setNewName(e.target.value)}
                        onBlur={handleBlur}
                        onKeyDown={handleKeyDown}
                        autoFocus
                    />
                ) : (
                    <p className={textClass} onDoubleClick={handleEdit}>{itemName}</p>
                )}
            </div>

            <button className='btn list-child-delete' onClick={deleteItem}>
                <i className="fa-solid fa-trash"></i>
            </button>
        </li>
    );
}

ChecklistChild.propTypes = {
    itemName: PropTypes.string.isRequired,
    checked: PropTypes.bool.isRequired,
    onToggle: PropTypes.func.isRequired,
    deleteItem: PropTypes.func.isRequired,
    onUpdateItemName: PropTypes.func.isRequired,
};

export default ChecklistChild;
