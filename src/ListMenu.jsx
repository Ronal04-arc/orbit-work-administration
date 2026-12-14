import PropTypes from 'prop-types';
import { useEffect, useRef, useState } from 'react';
import './BackgroundCard.css';

export function ListMenu({ onClose, onDeleteList, listId, buttonRef }) {
    const menuRef = useRef(null);
    const [menuPosition, setMenuPosition] = useState({ top: -9999, left: -9999 });

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (menuRef.current && !menuRef.current.contains(event.target)) {
                onClose();
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, [onClose]);

    useEffect(() => {
        if (buttonRef) {
            const rect = buttonRef.getBoundingClientRect();
            setMenuPosition({
                top: rect.bottom + window.scrollY,
                left: rect.left + window.scrollX
            });
        }
    }, [buttonRef]);

    const handleDeleteList = () => {
        onDeleteList(listId);
        onClose();
    };

    return (
        <div
            className='background-card'
            ref={menuRef}
            style={{
                position: 'absolute',
                top: `${menuPosition.top}px`,
                left: `${menuPosition.left}px`,
            }}
            role="menu"
            aria-labelledby="list-menu-header"
        >
            <div className='background-header'>
                <h3 id="list-menu-header">List Menu</h3>
                <button className="btn background-btn-close" onClick={onClose} aria-label="Close menu">
                    <i className="fa-solid fa-x"></i>
                </button>
            </div>

            <hr />
            <button className='btn' onClick={handleDeleteList} aria-label={`Delete list ${listId}`}>
                Eliminar Lista
            </button>
        </div>
    );
}

ListMenu.propTypes = {
    onClose: PropTypes.func.isRequired, // Function to close the menu
    onDeleteList: PropTypes.func.isRequired, // Function to delete the list
    listId: PropTypes.string.isRequired, // ID of the list to be deleted
    buttonRef: PropTypes.object.isRequired, // Reference to the button that opens the menu
};

export default ListMenu;
