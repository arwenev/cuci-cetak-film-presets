import React from 'react';
import { useFilterController } from './useFilterController';
import './FilterView.css';

const CSS_FILTER_PRESETS = {
  'original': 'none',
  'editorial-bw': 'grayscale(100%) contrast(1.55) brightness(0.92) saturate(0%) blur(0.15px)',
  'espresso-sepia': 'grayscale(100%) sepia(55%) saturate(0.6) contrast(1.45) brightness(0.82) blur(0.15px)',
  'olive-matte': 'grayscale(100%) sepia(35%) saturate(0.45) contrast(1.45) brightness(0.88) hue-rotate(60deg) blur(0.15px)'
};

export const FilterView = () => {
  const {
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
  } = useFilterController();

  return (
    <div className="preset-vibe-booth">
      <header className="app-header">
        <h1 className="app-title">Cuci & Cetak</h1>
        <p className="app-subtitle">film presets</p>
      </header>

      <main className="app-main">
        <section className="image-container">
          {!imageUrl ? (
            <div className="empty-state" onClick={triggerUpload}>
              <div className="empty-state-content">
                <svg
                  className="upload-icon"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                >
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                  <polyline points="17 8 12 3 7 8" />
                  <line x1="12" y1="3" x2="12" y2="15" />
                </svg>
                <p className="empty-state-text">click to upload</p>
                <p className="empty-state-hint">jpg, png, heic</p>
              </div>
            </div>
          ) : (
            <div className="image-wrapper">
              <img
                ref={imageRef}
                src={imageUrl}
                alt=""
                className="preview-image"
                style={{ filter: CSS_FILTER_PRESETS[selectedFilter] }}
                onLoad={handleImageLoad}
              />
              {isProcessing && (
                <div className="processing-overlay">
                  <div className="spinner" />
                  <p className="processing-text">processing...</p>
                </div>
              )}
            </div>
          )}
        </section>

        {imageLoaded && (
          <section className="filter-toolbar">
            <div className="filter-buttons">
              <button
                className={`filter-btn ${selectedFilter === 'original' ? 'active' : ''}`}
                onClick={() => handleFilterSelect('original')}
                disabled={isProcessing}
              >
                original
              </button>
              <button
                className={`filter-btn ${selectedFilter === 'editorial-bw' ? 'active' : ''}`}
                onClick={() => handleFilterSelect('editorial-bw')}
                disabled={isProcessing}
              >
                editorial b&w
              </button>
              <button
                className={`filter-btn ${selectedFilter === 'espresso-sepia' ? 'active' : ''}`}
                onClick={() => handleFilterSelect('espresso-sepia')}
                disabled={isProcessing}
              >
                espresso sepia
              </button>
              <button
                className={`filter-btn ${selectedFilter === 'olive-matte' ? 'active' : ''}`}
                onClick={() => handleFilterSelect('olive-matte')}
                disabled={isProcessing}
              >
                olive matte
              </button>
            </div>
          </section>
        )}

        {error && (
          <div className="error-banner">
            <svg
              className="error-icon"
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="8" x2="12" y2="12" />
              <line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
            <span>{error}</span>
          </div>
        )}

        <section className="action-buttons">
          {imageLoaded ? (
            <>
              <button
                className="btn btn-secondary"
                onClick={handleReset}
                disabled={isProcessing}
              >
                new image
              </button>
              <button
                className="btn btn-primary"
                onClick={handleExport}
                disabled={isProcessing}
              >
                {isProcessing ? 'exporting...' : 'export'}
              </button>
            </>
          ) : (
            <button
              className="btn btn-primary"
              onClick={triggerUpload}
            >
              select
            </button>
          )}
        </section>
      </main>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleImageUpload}
        style={{ display: 'none' }}
      />

      <canvas
        ref={canvasRef}
        style={{ display: 'none' }}
      />

      <footer className="app-footer">
        <p className="footer-text">
          local processing only
        </p>
      </footer>
    </div>
  );
};

export default FilterView;
