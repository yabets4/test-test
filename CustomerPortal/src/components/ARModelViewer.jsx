import React, { useEffect, useRef } from 'react';
// @google/model-viewer is loaded via CDN in index.html to avoid Vite optimization issues

const ARModelViewer = ({ src, iosSrc, alt = "3D Product Preview", poster }) => {
    const modelRef = useRef(null);

    useEffect(() => {
        // Optional: Add event listeners for model-viewer events
        const modelViewer = modelRef.current;
        if (modelViewer) {
            modelViewer.addEventListener('load', () => {
                console.log('Model loaded successfully');
            });
            modelViewer.addEventListener('error', (details) => {
                console.error('Error loading model:', details);
            });
        }
    }, []);

    return (
        <div className="relative w-full h-[300px] sm:h-[400px] bg-gray-800/50 rounded-2xl overflow-hidden border border-gray-700 shadow-2xl group">
            <model-viewer
                ref={modelRef}
                src={src}
                ios-src={iosSrc}
                alt={alt}
                poster={poster}
                ar
                ar-modes="webxr scene-viewer quick-look"
                ar-placement="floor"
                camera-controls
                auto-rotate
                shadow-intensity="1"
                environment-image="neutral"
                exposure="1"
                style={{
                    width: '100%',
                    height: '100%',
                    backgroundColor: 'transparent',
                    '--poster-color': 'transparent',
                }}
                className="reveal"
            >
                <button
                    slot="ar-button"
                    className="absolute bottom-4 right-4 bg-white/10 backdrop-blur-md border border-white/20 text-white px-4 py-2 rounded-full flex items-center gap-2 hover:bg-white/20 transition-all shadow-lg active:scale-95"
                >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 10l-2 1m0 0l-2-1m2 1v2.5M20 7l-2 1m2-1l-2-1m2 1v2.5M14 4l-2-1-2 1M4 7l2-1M4 7l2 1M4 7v2.5M12 21l-2-1m2 1l2-1m-2 1v-2.5M6 18l-2-1v-2.5M18 18l2-1v-2.5" />
                    </svg>
                    <span className="text-xs font-bold uppercase tracking-wider">View in AR</span>
                </button>

                <div className="absolute top-4 left-4 pointer-events-none">
                    <div className="bg-blue-500/20 text-blue-400 border border-blue-500/30 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-tighter">
                        3D Interactive
                    </div>
                </div>

                <div slot="poster" className="absolute inset-0 flex items-center justify-center bg-gray-800">
                    <div className="animate-pulse flex flex-col items-center gap-4">
                        <div className="w-12 h-12 rounded-full border-t-2 border-blue-500 border-r-2 border-gray-600 animate-spin"></div>
                        <span className="text-xs text-gray-500 font-medium tracking-widest uppercase">Initializing 3D Environment</span>
                    </div>
                </div>
            </model-viewer>
        </div>
    );
};

export default ARModelViewer;
