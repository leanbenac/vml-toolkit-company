"use client";

import React, { useState, useRef, useEffect } from 'react';
import styles from './ToolCard.module.css';

interface ToolCardProps {
  id: string;
  name: string;
  description: string;
  category?: string;
  imageUrl?: string;
  fileUrl: string;
  docsUrl?: string;
  downloads: number;
  onDownload: (id: string, fileUrl: string) => void;
  onEdit: (id: string) => void;
  onShare?: (id: string, name: string) => void;
  isTrending?: boolean;
  author?: string;
  team?: string;
}

const categoryLabels: Record<string, string> = {
  Extensiones: 'Extensiones Chrome',
  AppWebs: 'AppWebs',
  Scripts: 'Scripts',
  Bots: 'Bots',
  Docs: 'Docs',
};

const categoryColors: Record<string, string> = {
  Extensiones: '#06b6d4',
  AppWebs: '#10b981',
  Scripts: '#8b5cf6',
  Bots: '#f43f5e',
  Docs: '#f59e0b',
};

const categoryRGBs: Record<string, string> = {
  Extensiones: '6, 182, 212',
  AppWebs: '16, 185, 129',
  Scripts: '139, 92, 246',
  Bots: '244, 63, 94',
  Docs: '245, 158, 11',
};

const categoryActionLabels: Record<string, string> = {
  Extensiones: 'Descargar',
  AppWebs: 'Abrir App',
  Docs: 'Abrir Doc',
};

export const ToolCard: React.FC<ToolCardProps> = ({
  id,
  name,
  description,
  category = 'AppWebs',
  imageUrl,
  fileUrl,
  docsUrl,
  downloads,
  onDownload,
  onEdit,
  onShare,
  isTrending,
  author,
  team,
}) => {
  const neonColor = categoryColors[category] || '#ffffff';
  const [isExpanded, setIsExpanded] = useState(false);
  const [isLongDescription, setIsLongDescription] = useState(false);
  const [copied, setCopied] = useState(false);
  const placeholderRef = useRef<HTMLParagraphElement>(null);
  const copyTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimeoutRef.current) {
        clearTimeout(copyTimeoutRef.current);
      }
    };
  }, []);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--mouse-x', `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty('--mouse-y', `${e.clientY - rect.top}px`);
  };

  const handleShareClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    if (!onShare) return;
    onShare(id, name);
    setCopied(true);
    if (copyTimeoutRef.current) {
      clearTimeout(copyTimeoutRef.current);
    }
    copyTimeoutRef.current = setTimeout(() => {
      setCopied(false);
    }, 1500);
  };
  
  // Determinamos dinámicamente si el texto supera las líneas permitidas
  useEffect(() => {
    const checkOverflow = () => {
      if (placeholderRef.current) {
        // Si el contenido real (scrollHeight) es mayor que el contenedor visible (clientHeight)
        setIsLongDescription(placeholderRef.current.scrollHeight > placeholderRef.current.clientHeight);
      }
    };

    checkOverflow();
    window.addEventListener('resize', checkOverflow);
    return () => window.removeEventListener('resize', checkOverflow);
  }, [description]);

  return (
    <div 
      className={`${styles.card} card-glass ${isTrending ? styles.trendingCard : ''}`}
      onMouseMove={handleMouseMove}
      style={{
        '--neon-color': neonColor,
        '--neon-color-rgb': categoryRGBs[category] || '255, 255, 255'
      } as React.CSSProperties}
    >
      <div className={styles.cardEffects} aria-hidden="true">
        <div className={styles.topHighlight} />
        <div className={styles.spotlight} />
      </div>
      {isTrending && (
        <div className={styles.trendingBadge}>
          <span>🔥 MÁS POPULAR</span>
        </div>
      )}
      
      <div className={styles.imageContainer}>
        {imageUrl ? (
          <>
            <div 
              className={styles.blurredBackdrop} 
              style={{ backgroundImage: `url(${imageUrl})` }}
            />
            <img src={imageUrl} alt={name} className={styles.image} />
          </>
        ) : (
          <div className={styles.placeholder}>
            <div 
              className={styles.neonWrapper}
              style={{ '--neon-color': neonColor } as React.CSSProperties}
            >
              <span className={styles.placeholderLetter}>{name[0]}</span>
            </div>
          </div>
        )}
        <span 
          className={styles.categoryBadge}
          style={{
            '--neon-color': neonColor,
            '--neon-color-rgb': categoryRGBs[category] || '255, 255, 255'
          } as React.CSSProperties}
        >
          {categoryLabels[category] ?? category}
        </span>
        {onShare && (
          <button
            type="button"
            onClick={handleShareClick}
            className={`${styles.shareBtn} ${copied ? styles.shareBtnCopied : ''}`}
            title={copied ? "Link copiado" : "Copiar link para compartir"}
            aria-label={copied ? `Link de ${name} copiado` : `Copiar link de ${name}`}
          >
            {copied ? (
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="20 6 9 17 4 12"></polyline>
              </svg>
            ) : (
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="18" cy="5" r="3"></circle>
                <circle cx="6" cy="12" r="3"></circle>
                <circle cx="18" cy="19" r="3"></circle>
                <line x1="8.59" y1="13.51" x2="15.42" y2="17.49"></line>
                <line x1="15.41" y1="6.51" x2="8.59" y2="10.49"></line>
              </svg>
            )}
          </button>
        )}
      </div>

      <div className={styles.content}>
        <div className={styles.headerRow}>
          <h3 className={styles.title} title={name}>{name}</h3>
          {team && (
            <div className={styles.teamBadge}>
              {team}
            </div>
          )}
        </div>
        
        <div className={styles.descriptionContainer}>
          <div className={styles.descriptionWrapper}>
            <p className={styles.descriptionPlaceholder} ref={placeholderRef}>{description}</p>
            <div className={`${styles.descriptionText} ${isExpanded ? styles.expanded : ''}`} style={{ '--neon-color-rgb': categoryRGBs[category] || '255, 255, 255' } as React.CSSProperties}>
              {description}
            </div>
          </div>
          {isLongDescription && (
            <button 
              className={styles.readMoreBtn} 
              onClick={(e) => {
                e.preventDefault();
                setIsExpanded(!isExpanded);
              }}
              style={{ '--neon-color': neonColor } as React.CSSProperties}
            >
              {isExpanded ? (
                <>
                  Ver menos
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="18 15 12 9 6 15"></polyline></svg>
                </>
              ) : (
                <>
                  Leer más
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="6 9 12 15 18 9"></polyline></svg>
                </>
              )}
            </button>
          )}
        </div>
        
        <div className={styles.metaInfo}>
          {author && (
            <div className={styles.authorInfo} title={`By ${author}`}>
              <span className={styles.authorLabel}>By</span> {author}
            </div>
          )}
          
          <div
            className={styles.miniDownloads}
            title={`${downloads || 0} ${category === 'AppWebs' || category === 'Docs' ? 'visitas' : 'descargas'}`}
          >
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
              <polyline points="7 10 12 15 17 10"></polyline>
              <line x1="12" y1="15" x2="12" y2="3"></line>
            </svg>
            <span className={styles.miniDownloadCount}>{downloads || 0}</span>
          </div>
        </div>

        <div className={styles.actions}>
          <button
            onClick={(e) => {
              e.preventDefault();
              onDownload(id, fileUrl);
            }}
            className={styles.button}
            disabled={!fileUrl || fileUrl === '#' || fileUrl === ''}
          >
            {!fileUrl || fileUrl === '#' || fileUrl === ''
              ? 'Próximamente'
              : (categoryActionLabels[category] ?? 'Descargar')}
          </button>

          {docsUrl && (
            <a
              href={docsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.docsBtnExtended}
              title="Ver Documentación"
            >
              <span>Ver Docs</span>
            </a>
          )}

          <button
            onClick={(e) => {
              e.preventDefault();
              onEdit(id);
            }}
            className={styles.editBtn}
            title="Editar herramienta"
            aria-label="Editar herramienta"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z"></path>
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
};
