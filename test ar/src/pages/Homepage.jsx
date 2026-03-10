import React from 'react';
import { ChevronDown, ArrowRight, Home, Zap, Star } from 'lucide-react'; 
import {Link} from 'react-router-dom';
// --- COLOR PALETTE (The Ethiopian-Anime Fusion) ---
const COLORS = {
    primary: 'bg-red-700 hover:bg-red-600', // Deep Red (Bold Impact)
    secondary: 'text-yellow-400', // Gold/Yellow (Highlight)
    accent: 'bg-green-600 hover:bg-green-700', // Green (Contrast)
    background: 'bg-white', // Clean White base for Manga contrast
    text: 'text-gray-900',
    border: 'border-red-700',
};

// Dummy Data
const collectionSpotlight = {
    name: 'The Lion of Judah Series',
    focus: "A dynasty of design. Form sculpted with the pride and structure of the Empire.",
    focusPiece: { 
        name: 'The Throne Lounge Chair', 
        price: 3400, 
        // Stylized visual cue
        image: '[Anime-style rendering of a regal chair with gold accents and bold black outlines]' 
    }
};

// --- Pattern Component (Simplified speed lines / angular geometry) ---
const SpeedLinesPattern = () => (
    <div className="absolute inset-0 opacity-10 pointer-events-none">
        <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
            <defs>
                <pattern id="speed-pattern" x="0" y="0" width="15" height="15" patternUnits="userSpaceOnUse">
                    {/* Diagonal lines mimicking speed/impact */}
                    <path d="M 0 0 L 15 15 M 15 0 L 0 15" stroke="currentColor" strokeWidth="2" />
                </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#speed-pattern)" className="text-red-700"/>
        </svg>
    </div>
);


const Homepage = () => {

    const scrollToSection = (id) => {
        document.getElementById(id).scrollIntoView({ behavior: 'smooth' });
    };

    return (
        // Clean White base for high-contrast anime look
        <div className={`min-h-screen ${COLORS.background} font-sans antialiased`}>
            
            {/* 1. Header/Navigation - Bold & Graphic */}
            <header className={`sticky top-0 z-50 bg-white shadow-xl border-b-4 ${COLORS.border}`}>
                <div className="flex justify-between items-center max-w-7xl mx-auto px-6 py-4">
                    {/* Logo styled like a comic title font */}
                    <div className={`text-5xl font-black tracking-tighter ${COLORS.text} uppercase`}>
                        <span className={`text-red-700`}>KING</span>SWOOD
                    </div>
                    <nav className="hidden md:flex space-x-8 text-lg font-semibold text-gray-800">
                        <Link to="/customizer">
                        <p  className="hover:text-red-700 transition duration-300 relative group">HOME<span className={`absolute bottom-0 left-0 w-full h-1 ${COLORS.accent} transform scale-x-0 group-hover:scale-x-100 transition-transform duration-300`}></span></p></Link>
                        <a href="#collection" className="hover:text-red-700 transition duration-300 relative group">COLLECTION</a>
                        <a href="#vision" className="hover:text-red-700 transition duration-300 relative group">VISION</a>
                    </nav>
                    <Link to="/customizer">
                    <button className={`flex items-center space-x-2 text-white ${COLORS.accent} px-5 py-2 rounded-full font-bold shadow-lg transition duration-300`}>
                        <Zap size={20} />
                        <span>Activate</span>
                    </button>
                    </Link>
                </div>
            </header>

            {/* 2. Hero Section - Massive Text & Dynamic Visuals */}
            <section id="hero" className="relative pt-24 pb-16 overflow-hidden min-h-[90vh] flex items-center">
                <SpeedLinesPattern /> {/* Manga Speed Lines/Geometry */}
                
                <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center relative z-10">
                    
                    {/* Left: Headline - Over-the-top, Anime-style impact */}
                    <div className="md:w-1/2 pt-10 pb-10">
                        <h1 className="text-7xl md:text-9xl font-extrabold leading-none text-red-700 uppercase drop-shadow-lg">
                            DESIGN <span className={COLORS.secondary}>POWER</span> LEVEL: MAX
                        </h1>
                        <p className="mt-6 text-3xl font-light text-gray-800 max-w-lg italic border-l-4 border-yellow-400 pl-4">
                            "The next evolution of interior art. **Kingswood** transforms your space into a high-stakes setting."
                        </p>
                        
                        <button 
                            onClick={() => scrollToSection('collection')}
                            className={`mt-10 inline-flex items-center space-x-3 text-xl font-black text-white ${COLORS.primary} px-10 py-4 rounded-lg shadow-[5px_5px_0_0_#facc15] transition duration-200 hover:shadow-[7px_7px_0_0_#facc15] uppercase`}
                        >
                            <span>Enter the Saga</span>
                            <ArrowRight size={24} />
                        </button>
                    </div>
                    
                    {/* Right: Abstract, Stylized Furniture-related Visual */}
                    <div className="md:w-1/2 flex justify-center p-4">
                        <div className="w-full max-w-md h-[400px] bg-white rounded-xl overflow-hidden shadow-2xl border-4 border-gray-900 flex items-center justify-center text-gray-900 font-black text-4xl p-8 transform rotate-3">
                            {/* Instead of a product, show an elemental design component */}
                            [Close-up, bold line art of a dynamic corner joint or a stylized sunburst pattern (Meskel Cross influence) in black/red/gold]
                        </div>
                    </div>
                </div>
            </section>

            {/* 3. Collection Spotlight - Manga Panel Feel */}
            <section id="collection" className="py-24 bg-gray-900 text-white">
                <div className="max-w-7xl mx-auto px-6 lg:px-8">
                    <h2 className={`text-6xl font-black text-white mb-12 uppercase border-b-8 pb-3 ${COLORS.border}`}>
                        <span className={COLORS.secondary}>CHAPTER 01:</span> {collectionSpotlight.name}
                    </h2>
                    
                    <div className="flex flex-col md:flex-row gap-12 items-center">
                        
                        {/* Left: Stylized Visual (Focus Piece) */}
                        <div className="md:w-1/2 relative border-4 border-white shadow-2xl">
                            <div className="h-[450px] bg-red-900 flex items-center justify-center relative">
                                {/* The highly stylized product representation */}
                                {collectionSpotlight.focusPiece.image}
                            </div>
                            {/* Onomatopoeia Accent (Bold, graphic text box) */}
                            <div className={`absolute top-0 right-0 p-3 ${COLORS.accent} text-gray-900 text-xl font-black transform translate-x-4 -translate-y-4 shadow-lg border-2 border-gray-900`}>
                                *FLASH*
                            </div>
                        </div>

                        {/* Right: Text Block & Action */}
                        <div className="md:w-1/2">
                            <p className={`text-xl font-bold uppercase ${COLORS.secondary} tracking-widest`}>Legendary Tier</p>
                            <h3 className="text-5xl font-extrabold uppercase mt-2 leading-tight">
                                {collectionSpotlight.focusPiece.name}
                            </h3>
                            <p className="mt-6 text-xl text-gray-300 border-l-4 border-yellow-400 pl-4 italic">
                                {collectionSpotlight.focus}
                            </p>
                            
                            <div className="mt-8 text-4xl font-extrabold">
                                Price: <span className={COLORS.secondary}>${collectionSpotlight.focusPiece.price}</span>
                            </div>

                            <a 
                                href="#"
                                className={`mt-6 inline-flex items-center space-x-3 text-lg font-black uppercase tracking-wide text-white ${COLORS.primary} px-8 py-3 rounded-none border-b-4 border-white transition duration-300 hover:border-yellow-400`}
                            >
                                <span>Initiate Purchase</span>
                                <Star size={20} />
                            </a>
                        </div>
                    </div>
                </div>
            </section>

            {/* 4. Footer - Minimalist Graphic Look */}
            <footer className="py-8 bg-gray-100 text-gray-600 border-t-4 border-gray-900">
                <div className="max-w-7xl mx-auto px-6 lg:px-8 flex justify-between items-center">
                    <p className="text-sm font-mono">&copy; {new Date().getFullYear()} Kingswood. The New Era.</p>
                    <div className="flex space-x-4 text-sm">
                        <a href="#" className="hover:text-red-700">Mission</a>
                        <a href="#" className="hover:text-red-700">Support</a>
                    </div>
                </div>
            </footer>
        </div>
    );
};

export default Homepage;