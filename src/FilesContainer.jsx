import { useState } from 'react';
import { ItemChildGallery } from './ItemChildGallery.jsx';
import { ImageUploader } from './ImageUploader';
import { ViewInfoImg } from './ViewInfoImg';
import './Task.css';

export function FilesContainer() {
    const [uploadedImages, setUploadedImages] = useState([]);
    const [selectedImage, setSelectedImage] = useState(null);

    const handleImagesUploaded = (images) => {
        setUploadedImages([...uploadedImages, ...images]); // Agregar las imágenes subidas a la galería
    };

    const handleImageClick = (imageSrc) => {
        setSelectedImage(imageSrc);
    };

    const handleCloseViewInfo = () => {
        setSelectedImage(null);
    };

    const handleDeleteImage = (imageSrc) => {
        setUploadedImages(uploadedImages.filter(img => img !== imageSrc));
    };
    
    return (
        <>
        <div className="task-section">
            <hr />
            <h3>Imágenes</h3>
            <ImageUploader onImagesUploaded={handleImagesUploaded} />
            
            <div className="task-galeria">
                {uploadedImages.map((src, index) => (
                    <ItemChildGallery 
                        key={index}
                        imageSrc={src}
                        onImageClick={handleImageClick}
                    />
                ))}
            </div>
        </div>
        {selectedImage && (
            <ViewInfoImg
                imageSrc={selectedImage}
                onClose={handleCloseViewInfo}
                onDelete={handleDeleteImage}  // Pasar la función de eliminación al componente ViewInfoImg
            />
        )}
        </>

    );
}
