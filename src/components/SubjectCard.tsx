import React, { useRef } from 'react';
import './SubjectCard.css';

interface SubjectCardProps {
   label: string;
   accentColor: string;
   imageUrl: string | null;
   onSelectFile: (file: File) => void;   // triggers crop modal
   subject: 'A' | 'B';
}

const SubjectCard: React.FC<SubjectCardProps> = ({
   label,
   accentColor,
   imageUrl,
   onSelectFile,
   subject,
}) => {
   const fileInputRef = useRef<HTMLInputElement>(null);

   const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) onSelectFile(file);
   };

   return (
      <div className="subject-card" style={{ borderColor: accentColor + '40' }}>
         <label className="card-label" style={{ color: accentColor }}>
            {label}
         </label>
         <div
            className="card-image-container"
            onClick={() => fileInputRef.current?.click()}
         >
            {imageUrl ? (
               <img src={imageUrl} alt={label} className="card-image" />
            ) : (
               <div className="card-placeholder">
                  <span>+</span>
               </div>
            )}
         </div>
         <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="file-input"
            id={`file-${subject}`}
         />
      </div>
   );
};

export default SubjectCard;