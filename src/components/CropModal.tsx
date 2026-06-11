import React, { useEffect, useRef, useState } from 'react';
import Cropper from 'cropperjs';
import 'cropperjs/dist/cropper.css';   // use correct path for cropperjs@1.6.x
import './CropModal.css';

interface CropModalProps {
   file: File | null;
   onCropDone: (dataUrl: string) => void;
   onClose: () => void;
}

const CropModal: React.FC<CropModalProps> = ({ file, onCropDone, onClose }) => {
   const imgRef = useRef<HTMLImageElement>(null);
   const cropperRef = useRef<Cropper | null>(null);
   const [ready, setReady] = useState(false);

   useEffect(() => {
      if (!file || !imgRef.current) return;

      const reader = new FileReader();
      reader.onload = (e) => {
         if (!imgRef.current) return;
         imgRef.current.src = e.target?.result as string;

         // Clean up any previous cropper
         cropperRef.current?.destroy();

         try {
            cropperRef.current = new Cropper(imgRef.current, {
               aspectRatio: 1,
               viewMode: 2,
               autoCropArea: 0.8,
               responsive: true,
               ready() {
                  // Cropper is fully initialised
                  setReady(true);
               },
            });
         } catch (err) {
            console.error('Cropper init error:', err);
            setReady(false);
         }
      };
      reader.readAsDataURL(file);

      return () => {
         cropperRef.current?.destroy();
         cropperRef.current = null;
         setReady(false);
      };
   }, [file]);

   const handleDone = () => {
      if (!cropperRef.current || !ready) {
         console.warn('Cropper not ready yet');
         return;
      }

      try {
         const canvas = cropperRef.current.getCroppedCanvas({ width: 224, height: 224 });
         if (!canvas) {
            console.error('getCroppedCanvas returned null – fallback to original image');
            // fallback: use the original file as data URL
            const reader = new FileReader();
            reader.onload = (ev) => {
               onCropDone(ev.target?.result as string);
            };
            reader.readAsDataURL(file!);
            return;
         }

         const dataUrl = canvas.toDataURL('image/jpeg', 0.9);
         onCropDone(dataUrl);
      } catch (error) {
         console.error('Crop error:', error);
      }
   };

   return (
      <div className="modal-overlay">
         <div className="modal-content">
            <div className="modal-header">
               <h3>Crop Image</h3>
               <button type="button" className="modal-close" onClick={onClose}>
                  &times;
               </button>
            </div>
            <div className="crop-container">
               <img ref={imgRef} alt="Crop preview" />
            </div>
            <div className="modal-footer">
               <button
                  type="button"
                  className="btn primary"
                  disabled={!ready}
                  onClick={handleDone}
               >
                  {ready ? 'Done' : 'Loading...'}
               </button>
            </div>
         </div>
      </div>
   );
};

export default CropModal;