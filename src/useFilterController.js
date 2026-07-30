import { useState, useRef, useCallback } from 'react';
import { applyMatrix, createDownloadLink, validateImage } from './FilterModel';

export const useFilterController = () => {
  const [selectedFilter, setSelectedFilter] = useState('original');
  const [imageUrl, setImageUrl] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState(null);
  const [imageLoaded, setImageLoaded] = useState(false);

  const canvasRef = useRef(null);
  const imageRef = useRef(null);
  const fileInputRef = useRef(null);

  const handleImageUpload = useCallback((event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const maxFileSize = 50 * 1024 * 1024;
    if (file.size > maxFileSize) {
      setError('file too large');
      return;
    }

    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/heic', 'image/heif', 'image/webp'];
    if (!allowedTypes.includes(file.type.toLowerCase())) {
      setError('invalid file');
      return;
    }

    setError(null);
    setImageLoaded(false);
    setSelectedFilter('original');

    const reader = new FileReader();
    reader.onload = (e) => setImageUrl(e.target.result);
    reader.onerror = () => setError('upload failed');
    reader.readAsDataURL(file);
  }, []);

  const handleImageLoad = useCallback(() => {
    if (!imageRef.current) return;

    const validation = validateImage(imageRef.current);
    if (!validation.valid) {
      setError(validation.message);
      setImageUrl(null);
      return;
    }

    setImageLoaded(true);
    setError(null);
  }, []);

  const handleFilterSelect = useCallback((filterType) => {
    setSelectedFilter(filterType);
    setError(null);
  }, []);

  const triggerUpload = useCallback(() => {
    fileInputRef.current?.click();
  }, []);

  const handleExport = useCallback(() => {
    if (!imageRef.current || !canvasRef.current || !imageLoaded) {
      setError('no image');
      return;
    }

    setIsProcessing(true);
    setError(null);

    try {
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d', {
        willReadFrequently: false,
        alpha: false
      });

      const img = imageRef.current;
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      ctx.drawImage(img, 0, 0, img.naturalWidth, img.naturalHeight);

      if (selectedFilter !== 'original') {
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const processedData = applyMatrix(imageData, selectedFilter);
        ctx.putImageData(processedData, 0, 0);
      }

      const filterNames = {
        'original': 'original',
        'editorial-bw': 'editorial-bw',
        'espresso-sepia': 'espresso-sepia',
        'olive-matte': 'olive-matte'
      };

      const filterName = filterNames[selectedFilter];
      const success = createDownloadLink(canvas, filterName);

      if (!success) {
        setError('export failed');
      }
    } catch {
      setError('export failed');
    } finally {
      setIsProcessing(false);
    }
  }, [imageLoaded, selectedFilter]);

  const handleReset = useCallback(() => {
    setImageUrl(null);
    setImageLoaded(false);
    setSelectedFilter('original');
    setError(null);
    setIsProcessing(false);

    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  }, []);

  return {
    selectedFilter,
    imageUrl,
    isProcessing,
    error,
    imageLoaded,
    canvasRef,
    imageRef,
    fileInputRef,
    handleImageUpload,
    handleImageLoad,
    handleFilterSelect,
    handleExport,
    triggerUpload,
    handleReset,
  };
};
