import React, { useState, useEffect } from 'react';
import { TransformWrapper, TransformComponent } from 'react-zoom-pan-pinch';
import { Download, ArrowLeft, FileText } from 'lucide-react';
import { BLOGGER_BLOG_ID, BLOGGER_API_KEY, BLOGGER_CACHE_PREFIX } from '../config/blogger.js';

const BLOG_ID = BLOGGER_BLOG_ID;
const API_KEY = BLOGGER_API_KEY;

export default function EPaper() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [epaperList, setEpaperList] = useState([]);
  
  const [viewMode, setViewMode] = useState('list'); // 'list' or 'viewer'
  const [selectedPaper, setSelectedPaper] = useState(null);
  const [images, setImages] = useState([]);
  const [pdfLink, setPdfLink] = useState(null);

  useEffect(() => {
    const fetchEPaperList = async () => {
      try {
        setLoading(true);
        const cached = localStorage.getItem(`${BLOGGER_CACHE_PREFIX}_epaper`);
        if (cached) {
          try {
            const data = JSON.parse(cached);
            setEpaperList(data);
            setLoading(false);
          } catch(e) {}
        }

        const url = `https://www.googleapis.com/blogger/v3/blogs/${BLOG_ID}/posts?fetchImages=true&maxResults=30&key=${API_KEY}`;
        const response = await fetch(url);
        if (!response.ok) throw new Error('Network error');
        
        const data = await response.json();
        
        if (data.items && data.items.length > 0) {
          const filteredPosts = data.items.filter(post => post.labels?.some(label => label.toLowerCase() === 'epaper'));
          
          setEpaperList(filteredPosts);
          
          try {
            localStorage.setItem(`${BLOGGER_CACHE_PREFIX}_epaper`, JSON.stringify(filteredPosts));
          } catch (e) {}
        }
      } catch (err) {
        console.log('Error fetching EPaper (might be blocked by adblocker):', err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    
    fetchEPaperList();
  }, []);

  const openViewer = (post) => {
    setSelectedPaper(post);
    
    // Extract images and links using DOMParser
    const parser = new DOMParser();
    const doc = parser.parseFromString(post.content, 'text/html');
    
    // Extract images
    const imgElements = doc.querySelectorAll('img');
    const extractedImages = Array.from(imgElements).map(img => {
      const src = img.getAttribute('src');
      if (src) {
        // Replace Blogger sizing parameters (like /s320/ or /w400-h300/) with original size (/s0/)
        return src.replace(/\/(s[0-9]{2,5}|w[0-9]+-h[0-9]+(-[a-zA-Z0-9]+)?)\//gi, '/s0/');
      }
      return null;
    }).filter(Boolean);
    
    setImages(extractedImages.length > 0 ? extractedImages : (post.images ? post.images.map(img => img.url) : []));
    
    // Extract PDF link
    const pdfAnchor = Array.from(doc.querySelectorAll('a')).find(a => {
      const href = a.getAttribute('href');
      return href && (href.toLowerCase().includes('.pdf') || href.includes('drive.google.com'));
    });
    
    if (pdfAnchor) {
      setPdfLink(pdfAnchor.getAttribute('href'));
    } else {
      setPdfLink(null);
    }

    setViewMode('viewer');
  };

  const handleDownload = async () => {
    if (pdfLink) {
      window.open(pdfLink, '_blank');
    } else if (images.length > 0) {
      for (let i = 0; i < images.length; i++) {
        const url = images[i];
        try {
          const response = await fetch(url);
          const blob = await response.blob();
          const blobUrl = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = blobUrl;
          a.download = `epaper_page_${i + 1}.jpg`;
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          URL.revokeObjectURL(blobUrl);
          
          if (images.length > 1) {
            await new Promise(r => setTimeout(r, 500));
          }
        } catch (e) {
          window.open(images[i], '_blank');
        }
      }
    }
  };

  const formatDate = (dateString) => {
    const options = { year: 'numeric', month: 'short', day: 'numeric' };
    return new Date(dateString).toLocaleDateString('hi-IN', options);
  };

  if (loading && epaperList.length === 0) {
    return (
      <div className="flex justify-center items-center h-full pt-20">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#D92C2C]"></div>
      </div>
    );
  }

  if (error && epaperList.length === 0) {
    return (
      <div className="p-8 text-center text-gray-500 font-medium pt-20">
        {error ? 'ई-पेपर लोड करने में त्रुटि।' : 'कोई ई-पेपर उपलब्ध नहीं है।'}
      </div>
    );
  }

  if (epaperList.length === 0) {
    return (
      <div className="p-8 text-center text-gray-500 font-medium pt-20">
        कोई ई-पेपर उपलब्ध नहीं है।
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-gray-50">
      {viewMode === 'list' ? (
        <div className="flex flex-col pb-24 px-4 pt-4 mt-16 max-w-5xl mx-auto w-full">
          <h2 className="text-xl font-bold text-[#1A1A1A] mb-4">ई-पेपर संग्रह</h2>
          <div className="flex flex-col gap-3">
            {epaperList.map((post) => (
              <button
                key={post.id}
                onClick={() => openViewer(post)}
                className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex items-center gap-4 hover:bg-gray-50 transition-colors text-left"
              >
                <div className="w-12 h-12 rounded-lg bg-red-50 flex items-center justify-center text-[#D92C2C] shrink-0">
                  <FileText size={24} />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-bold text-[#1A1A1A] text-[15px] leading-snug line-clamp-2">
                    {post.title}
                  </h3>
                  <p className="text-xs text-gray-500 mt-1">
                    {formatDate(post.published)}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </div>
      ) : (
        <>
          <div className="bg-white p-3 shadow-sm z-10 sticky top-16 border-b border-gray-200">
            <button 
              onClick={() => setViewMode('list')}
              className="flex items-center gap-2 text-[#D92C2C] font-semibold text-sm hover:opacity-80 transition-opacity mb-2"
            >
              <ArrowLeft size={18} /> Back to Archive
            </button>
            <h2 className="font-bold text-[#1A1A1A] text-base leading-tight text-center">{selectedPaper.title}</h2>
            <p className="text-[10px] text-gray-500 mt-1 text-center">Pinch to zoom, pan to explore</p>
          </div>
          
          <div className="flex-1 overflow-auto relative bg-white">
            {images.length > 0 ? (
              <TransformWrapper
                initialScale={1}
                minScale={0.5}
                maxScale={4}
                centerOnInit={true}
                wheel={{ step: 0.1 }}
              >
                <TransformComponent wrapperStyle={{ width: "100%", height: "100%" }} contentStyle={{ width: "100%", paddingBottom: "100px", display: "flex", flexDirection: "column", gap: "10px", backgroundColor: "#f3f4f6" }}>
                  {images.map((img, idx) => (
                    <img 
                      key={idx} 
                      src={img} 
                      alt={`EPaper Page ${idx + 1}`} 
                      onLoad={(e) => e.currentTarget.classList.add('loaded')}
                      className="loaded w-full h-auto object-contain bg-white shadow-sm"
                    />
                  ))}
                </TransformComponent>
              </TransformWrapper>
            ) : (
              <div className="p-4 pb-24 text-gray-800" dangerouslySetInnerHTML={{ __html: selectedPaper.content }} />
            )}
          </div>

          <button 
            onClick={handleDownload}
            className="fixed bottom-24 right-4 bg-[#D92C2C] text-white p-4 rounded-full shadow-lg hover:bg-red-700 transition-colors z-[100] flex items-center justify-center cursor-pointer"
            aria-label="Download EPaper"
          >
            <Download size={24} />
          </button>
        </>
      )}
    </div>
  );
}
