import { useRef } from 'react';
import PropTypes from 'prop-types';
import './BackgroundCard.css';

export function ColorPicker({ color, onChangeColor, onSaveColor, savedColors, onSelectSavedColor , selectedColor}) {
    const colorInputRef = useRef(null);

    const handleClick = () => {
        colorInputRef.current.click();
    };

    return (
        <div className='div-color-picker'>
            <div className="color-picker" style={{ backgroundColor: color }} onClick={handleClick}>
                <input
                    type="color"
                    ref={colorInputRef}
                    className='color-input'
                    value={color}
                    onChange={onChangeColor}
                />
            </div>
            <div className="pred-colors-div">
                {savedColors.map((c, index) => (
                    <div
                        key={index}
                        style={{ backgroundColor: c }}
                        className={`save-color ${selectedColor === c ? 'selected-border' : ''}`}
                        onClick={() => onSelectSavedColor(c)}
                    ></div>
                ))}
            </div>
            <button className='btn btn-save-color' onClick={onSaveColor}>Save color</button>
        </div>
    );
};

ColorPicker.propTypes = {
    color: PropTypes.string.isRequired,
    onChangeColor: PropTypes.func.isRequired,
    onSaveColor: PropTypes.func.isRequired,
    savedColors: PropTypes.array.isRequired,
    onSelectSavedColor: PropTypes.func.isRequired,
    selectedColor: PropTypes.string.isRequired
};

export default ColorPicker;