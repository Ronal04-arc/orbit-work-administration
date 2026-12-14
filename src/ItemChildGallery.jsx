import './Task.css';
import PropTypes from 'prop-types';


export function ItemChildGallery({ imageSrc, onImageClick }) {

    const handleClick = () => {
        if (onImageClick) {
            onImageClick(imageSrc);
        }
    };

    return (
        <div className="gallery-item">
            <img onClick={handleClick} src={imageSrc} alt="Gallery Item" />
        </div>
    );
}

ItemChildGallery.propTypes = {
    imageSrc: PropTypes.string.isRequired,
    onImageClick: PropTypes.func,
};

export default ItemChildGallery;