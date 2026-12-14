import './ViewInfoImg.css';
import PropTypes from 'prop-types';

export function ViewInfoImg({ imageSrc, onClose, onDelete }) {

    const handleOpenInNewTab = () => {
        window.open(imageSrc, '_blank');
    };

    const handleDownload = () => {
        const link = document.createElement('a');
        link.href = imageSrc;
        link.download = imageSrc.split('/').pop();
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const handleDelete = () => {
        onDelete(imageSrc); // Llamar a la función onDelete y pasarle la imagen que se está mostrando
        onClose(); // Cerrar la vista de información de la imagen
    };

    return (
        <div className="view-info-img-container">
            <div className="view-info-img-wrapper">
                
                <div className="view-info-div-img">
                    <img src={imageSrc} alt="Gallery Item" className="view-info-img"/>
                </div>

                <div className="gallery-item-info">
                    <h2 className="gallery-item-title">{imageSrc.split('/').pop()}</h2>
                    <ul className="gallery-item-info-list">
                        <li className="gallery-item-info-list-item">Added Aug 22, 2024, 1:05 PM</li>
                        <li className="gallery-item-info-list-item">85.04 KB</li>
                    </ul>
                    <div className="gallery-item-btns">
                        <button className="btn gallery-item-btn" onClick={handleDownload}>Download</button>
                        <button className="btn gallery-item-btn" onClick={handleOpenInNewTab}>Open in new tab</button>
                        <button className="btn gallery-item-btn" onClick={handleDelete}>Delete</button>
                    </div>
                </div>

                <div className='gallery-item-div-close'>
                    <button className="btn gallery-item-btn-close" onClick={onClose}>
                        <i className="fa-solid fa-x"></i>
                    </button>
                </div>

            </div>
        </div>
    );
}

ViewInfoImg.propTypes = {
    imageSrc: PropTypes.string.isRequired,
    onClose: PropTypes.func.isRequired,
    onDelete: PropTypes.func.isRequired,
};

export default ViewInfoImg;