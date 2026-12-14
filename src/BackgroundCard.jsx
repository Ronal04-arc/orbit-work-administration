import { useState, useEffect } from 'react';
import { ColorPicker } from './ColorPicker';
import PropTypes from 'prop-types';
import './BackgroundCard.css';

export function BackgroundCard({ currentColor, onClose, onChangeBackground }) {
    const [color, setColor] = useState(currentColor || "#3f9ce9");
    const [selectedColor, setSelectedColor] = useState(''); // Guardar el color seleccionado
    const [savedColors, setSavedColors] = useState(() => {
        try {
            const saved = localStorage.getItem('savedColors');
            const parsed = saved ? JSON.parse(saved) : null;
            return Array.isArray(parsed) ? parsed : ['#ff0000', '#00ff00', '#0000ff'];
        } catch {
            return ['#ff0000', '#00ff00', '#0000ff'];
        }
    });

    useEffect(() => {
        try {
            localStorage.setItem('savedColors', JSON.stringify(savedColors));
        } catch {
            // Saved colors are optional; the active card color remains usable.
        }
    }, [savedColors]);

    const handleColorChange = (e) => {
        const newColor = e.target.value;
        setColor(newColor); // Solo actualizamos el color localmente
    };

    const handleSaveColor = () => {
        if (!savedColors.includes(color)) {
            setSavedColors([...savedColors, color]);
        } else setSelectedColor(color);
    };

    const handleSelectSavedColor = (selectedColor) => {
        setColor(selectedColor); // Cambia el color en el estado
        setSelectedColor(selectedColor); // Actualiza el color seleccionado
    };

    const handleResetColor = () => {
        setColor("#22272B");
        onChangeBackground("#22272B"); // Solo envía el color cuando se presiona el botón "Save"
        setSelectedColor('');
    };

    // Nueva función para guardar los cambios
    const handleSaveChanges = () => {
        onChangeBackground(color); // Solo envía el color cuando se presiona el botón "Save"
    };

    return (
        <div className='background-card card-colors'>
            <div className='background-header'>
                <h3>Fondo</h3>
                <button className="btn background-btn-close" onClick={onClose}>
                    <i className="fa-solid fa-x"></i>
                </button>
            </div>

            {/* Color Picker para seleccionar y guardar colores */}
            <ColorPicker
                color={color}
                onChangeColor={handleColorChange} // Cambia el color localmente
                onSaveColor={handleSaveColor}
                savedColors={savedColors}
                onSelectSavedColor={handleSelectSavedColor} // Al seleccionar un color, se aplica como fondo localmente
                selectedColor={selectedColor}
            />

            <hr />

            <div className='btn-save-changes-background'>
                <button className='btn' onClick={handleSaveChanges}>Save</button> {/* Solo al hacer clic aquí se guarda el cambio */}
                <button className='btn' onClick={handleResetColor}>Reset</button>
            </div>
        </div>
    );
}

BackgroundCard.propTypes = {
    currentColor: PropTypes.string.isRequired,
    onClose: PropTypes.func.isRequired,
    onChangeBackground: PropTypes.func.isRequired
};

export default BackgroundCard;
