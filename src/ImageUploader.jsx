import { useState } from 'react';
import './ImageUploader.css';
import PropTypes from 'prop-types';


export function ImageUploader({ onImagesUploaded }) {
    const [selectedImages, setSelectedImages] = useState([]);

    const handleFileSelect = (event) => {
        const files = Array.from(event.target.files);
        const imageFiles = files.filter(file => file.type.startsWith('image/'));

        if (imageFiles.length) {
            const newImages = imageFiles.map(file => URL.createObjectURL(file));
            setSelectedImages([...selectedImages, ...newImages]);
        }
    };

    const handleUpload = () => {
        if (onImagesUploaded && selectedImages.length > 0) {
            onImagesUploaded(selectedImages);
            setSelectedImages([]);
        }
    };

    const handleClear = () => {
        setSelectedImages([]);
    };


    const [showImages, setShowImages] = useState(false);

    const onShowImages = () => {
        setShowImages(!showImages);
    }
    return (
        <>
         {!showImages ? (
                <button className='btn btn-add-list' onClick={onShowImages}>
                    <i className="fa-solid fa-plus"></i> Add Imgs
                </button>
            ) : (
            <div className='container-image-uploader'>
                <div className='div-image-uploader'>
                    <div className='image-inputs-container'>
                        <label htmlFor="image_uploads">Choose images to upload</label>
                        <input
                            type="file"
                            name="image_uploads"
                            accept=".jpg, .jpeg, .png"
                            className="file-input"
                            onChange={handleFileSelect}
                            multiple
                        />

                        <button className='btn uploader-close' onClick={onShowImages}>
                            <i className="fa-solid fa-xmark"></i>
                        </button>
                    </div>

                    <div className='image-preview-container'>
                        {selectedImages.map((src, index) => (
                            <img key={index} src={src} alt={`selected-${index}`} className='image-preview' />
                        ))}
                    </div>
                </div>
                
                <div className='image-btn-container'>
                    <button className='btn' onClick={handleClear}>Clear</button>
                    <button className='btn' onClick={handleUpload}>Upload</button>
                </div>
            </div>
            )}
        </>
    );
}

ImageUploader.propTypes = {
    onImagesUploaded: PropTypes.func.isRequired,
};

export default ImageUploader;