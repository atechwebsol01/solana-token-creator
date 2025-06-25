import React, { useState, useRef } from 'react';
import { VALIDATION } from '../../config/app.config';

interface ImageUploaderProps {
  onImageChange: (file: File | null) => void;
  currentImage: File | null;
  isDisabled: boolean;
}

const ImageUploader: React.FC<ImageUploaderProps> = ({ 
  onImageChange, 
  currentImage,
  isDisabled 
}) => {
  const [dragActive, setDragActive] = useState<boolean>(false);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (file: File | null) => {
    if (!file) {
      onImageChange(null);
      setImagePreview(null);
      setError(null);
      return;
    }

    // Validate file type
    if (!VALIDATION.image.acceptedFormats.includes(file.type)) {
      setError('Please upload a valid image file (PNG, JPG, or GIF)');
      return;
    }

    // Validate file size
    if (file.size > VALIDATION.image.maxSizeBytes) {
      setError(`File size exceeds ${VALIDATION.image.maxSizeBytes / 1024 / 1024}MB limit`);
      return;
    }

    // Generate preview
    const reader = new FileReader();
    reader.onload = (e) => {
      if (e.target && typeof e.target.result === 'string') {
        setImagePreview(e.target.result);
      }
    };
    reader.readAsDataURL(file);

    onImageChange(file);
    setError(null);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFileChange(e.target.files[0]);
    }
  };

  const handleDrag = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileChange(e.dataTransfer.files[0]);
    }
  };

  const handleButtonClick = () => {
    if (isDisabled) return;
    fileInputRef.current?.click();
  };

  const handleRemoveImage = () => {
    onImageChange(null);
    setImagePreview(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="image-uploader">
      {!imagePreview ? (
        <div
          className={`
            border-2 border-dashed rounded-lg p-8 text-center transition-all duration-200
            ${dragActive ? 'border-blue-500 bg-blue-50' : 'border-gray-300 hover:border-blue-400 hover:bg-blue-50'}
            ${isDisabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
          `}
          onDragEnter={isDisabled ? undefined : handleDrag}
          onDragLeave={isDisabled ? undefined : handleDrag}
          onDragOver={isDisabled ? undefined : handleDrag}
          onDrop={isDisabled ? undefined : handleDrop}
          onClick={isDisabled ? undefined : handleButtonClick}
        >
          <div className="space-y-2">
            <svg 
              className="mx-auto h-14 w-14 text-gray-400" 
              fill="none" 
              viewBox="0 0 24 24" 
              stroke="currentColor" 
              aria-hidden="true"
            >
              <path 
                strokeLinecap="round" 
                strokeLinejoin="round" 
                strokeWidth={2} 
                d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" 
              />
            </svg>
            <div className="text-sm text-gray-600">
              <label className="relative cursor-pointer rounded-md font-medium text-blue-600 hover:text-blue-500">
                <span>Upload a file</span>
                <input
                  ref={fileInputRef}
                  id="file-upload"
                  name="file-upload"
                  type="file"
                  className="sr-only"
                  onChange={handleInputChange}
                  accept="image/png,image/jpeg,image/gif"
                  disabled={isDisabled}
                />
              </label>
              <p className="pl-1">or drag and drop</p>
            </div>
            <p className="text-xs text-gray-500">
              PNG, JPG, GIF up to {VALIDATION.image.maxSizeBytes / 1024 / 1024}MB
            </p>
            <p className="text-xs text-gray-500 mt-2">
              This image will be used as your token's logo in wallets and marketplaces
            </p>
          </div>
        </div>
      ) : (
        <div className="relative border rounded-lg overflow-hidden shadow-md transition-all hover:shadow-lg">
          <div className="aspect-square md:aspect-video bg-gray-50 flex items-center justify-center">
            <img 
              src={imagePreview} 
              alt="Token Preview" 
              className="max-w-full max-h-full object-contain p-2" 
            />
          </div>
          {!isDisabled && (
            <div className="absolute top-0 right-0 p-2 flex gap-2">
              <button
                type="button"
                onClick={handleButtonClick}
                className="bg-white text-blue-600 p-2 rounded-full hover:bg-blue-100 shadow-md"
                aria-label="Change image"
              >
                <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                  <path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z" />
                </svg>
              </button>
              <button
                type="button"
                onClick={handleRemoveImage}
                className="bg-white text-red-600 p-2 rounded-full hover:bg-red-100 shadow-md"
                aria-label="Remove image"
              >
                <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                </svg>
              </button>
            </div>
          )}
        </div>
      )}
      
      {error && (
        <div className="mt-2 text-sm text-red-600 bg-red-50 p-2 rounded flex items-start">
          <svg className="w-4 h-4 mt-0.5 mr-1.5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <span>{error}</span>
        </div>
      )}
      
      {currentImage && (
        <p className="mt-2 text-sm text-gray-600 flex items-center">
          <svg className="w-4 h-4 mr-1.5 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
          </svg>
          Selected: {currentImage.name} ({(currentImage.size / 1024).toFixed(1)} KB)
        </p>
      )}
    </div>
  );
};

export default ImageUploader;