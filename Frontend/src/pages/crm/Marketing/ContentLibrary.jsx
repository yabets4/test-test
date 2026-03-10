import React, { useState, useMemo } from 'react';
import { useMarketingPosts, useSyncMarketing, usePublishPost, useLinkPost } from '../hooks/useMarketing';
import { RefreshCw, Play, Facebook, Instagram, Video, ThumbsUp, MessageCircle, Share2, Eye, Link, ExternalLink, Search, Filter, Plus, Sparkles, TrendingUp } from 'lucide-react';

const ContentLibrary = () => {
    const [platform, setPlatform] = useState('');
    const [search, setSearch] = useState('');
    const { data: posts, isLoading } = useMarketingPosts(platform);
    const syncMutation = useSyncMarketing();
    const linkMutation = useLinkPost();

    const filteredPosts = useMemo(() => {
        const list = Array.isArray(posts) ? posts : [];
        return list.filter(p => p.content?.toLowerCase().includes(search.toLowerCase()));
    }, [posts, search]);

    const handleLink = (postId) => {
        const id = prompt("Link to Product/Lead ID:");
        if (id) linkMutation.mutate({ externalPostId: postId, linkedToType: 'Product', linkedToId: id });
    };

    if (isLoading) return (
        <div className="flex flex-col justify-center items-center p-40 space-y-4">
            <div className="relative">
                <RefreshCw className="animate-spin w-16 h-16 text-indigo-600" />
                <div className="absolute inset-0 animate-ping">
                    <RefreshCw className="w-16 h-16 text-indigo-400 opacity-20" />
                </div>
            </div>
            <p className="text-indigo-600 font-black tracking-widest uppercase text-sm animate-pulse">Aggregating Content...</p>
        </div>
    );

    return (
        <div className="space-y-8">
            {/* Toolbar */}
            <div className="relative group">
                <div className="absolute -inset-0.5 bg-gradient-to-r from-indigo-600 to-purple-600 rounded-3xl opacity-0 group-hover:opacity-10 blur transition duration-500"></div>
                <div className="relative flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6 bg-white dark:bg-gray-800 p-6 rounded-3xl shadow-xl border border-gray-100 dark:border-gray-700">
                    <div className="flex flex-wrap items-center gap-4 w-full lg:w-auto">
                        {/* Search */}
                        <div className="relative flex-1 lg:w-80">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                            <input
                                type="text"
                                placeholder="Search library..."
                                className="pl-12 pr-4 py-4 w-full bg-gray-50 dark:bg-gray-900 border-2 border-gray-100 dark:border-gray-700 rounded-2xl text-sm focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 outline-none dark:text-white transition-all font-medium"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                            />
                        </div>

                        {/* Platform Filter */}
                        <div className="flex bg-gray-100 dark:bg-gray-900 p-1.5 rounded-2xl shadow-inner border border-gray-200 dark:border-gray-700">
                            <PlatformTab active={platform === ''} label="All" onClick={() => setPlatform('')} />
                            <PlatformTab active={platform === 'facebook'} icon={<Facebook size={14} />} onClick={() => setPlatform('facebook')} />
                            <PlatformTab active={platform === 'instagram'} icon={<Instagram size={14} />} onClick={() => setPlatform('instagram')} />
                            <PlatformTab active={platform === 'tiktok'} icon={<Video size={14} />} onClick={() => setPlatform('tiktok')} />
                        </div>
                    </div>

                    <button
                        onClick={() => syncMutation.mutate()}
                        disabled={syncMutation.isPending}
                        className="w-full lg:w-auto flex items-center justify-center gap-3 px-8 py-4 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-2xl hover:from-indigo-700 hover:to-purple-700 transition-all shadow-lg shadow-indigo-500/30 font-bold disabled:opacity-50 hover:-translate-y-0.5"
                    >
                        <RefreshCw size={18} className={syncMutation.isPending ? 'animate-spin' : ''} />
                        Sync Global Feed
                    </button>
                </div>
            </div>

            {/* Content Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
                {filteredPosts.map((post) => (
                    <div key={post.external_post_id} className="group relative">
                        <div className="absolute -inset-0.5 bg-gradient-to-r from-indigo-600 to-purple-600 rounded-[32px] opacity-0 group-hover:opacity-20 blur transition duration-500"></div>
                        <div className="relative h-full bg-white dark:bg-gray-800 rounded-[32px] shadow-lg border border-gray-100 dark:border-gray-700 overflow-hidden hover:shadow-2xl transition-all duration-500 flex flex-col">
                            {/* Visual Asset */}
                            <div className="relative h-64 bg-gray-100 dark:bg-gray-900 overflow-hidden group/asset">
                                {post.media_url ? (
                                    <img
                                        src={post.media_url}
                                        alt="Content"
                                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                                    />
                                ) : (
                                    <div className="w-full h-full flex flex-col items-center justify-center text-gray-400 gap-3 p-8 text-center bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800">
                                        {getPlatformIcon(post.platform, 48, 'text-gray-300 dark:text-gray-700')}
                                        <span className="text-[10px] uppercase font-black tracking-widest opacity-50">{post.platform} Post</span>
                                    </div>
                                )}

                                {/* Platform Badge */}
                                <div className="absolute top-4 left-4">
                                    <div className={`p-3 rounded-2xl backdrop-blur-md border border-white/30 shadow-2xl transition-transform group-hover:scale-110 ${getPlatformColor(post.platform)}`}>
                                        {getPlatformIcon(post.platform, 16, 'text-white')}
                                    </div>
                                </div>

                                {/* Viral Badge */}
                                {(post.likes_count > 500 || post.reach_count > 5000) && (
                                    <div className="absolute top-4 right-4">
                                        <div className="flex items-center gap-1.5 px-3 py-1.5 bg-amber-500/90 backdrop-blur-md rounded-full border border-white/20 shadow-lg scale-90">
                                            <TrendingUp size={12} className="text-white" />
                                            <span className="text-[10px] font-black text-white uppercase">Viral</span>
                                        </div>
                                    </div>
                                )}

                                {/* Hover Play Button */}
                                {post.platform === 'tiktok' && (
                                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover/asset:opacity-100 transition-opacity flex items-center justify-center">
                                        <div className="p-4 bg-white/20 backdrop-blur-xl border border-white/30 rounded-full text-white">
                                            <Play size={24} fill="currentColor" />
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* Info Area */}
                            <div className="p-6 flex-1 flex flex-col">
                                <p className="text-gray-700 dark:text-gray-200 text-sm font-medium line-clamp-3 mb-6 h-12 leading-relaxed italic">
                                    "{post.content || "Experience this story on " + post.platform}"
                                </p>

                                {/* Performance Matrix */}
                                <div className="grid grid-cols-4 gap-2 py-4 border-y border-gray-50 dark:border-gray-700 mb-6 bg-gray-50/30 dark:bg-gray-900/10 -mx-6 px-6">
                                    <Metric icon={<ThumbsUp size={14} />} value={post.likes_count} label="Vibes" />
                                    <Metric icon={<MessageCircle size={14} />} value={post.comments_count} label="Talk" />
                                    <Metric icon={<Share2 size={14} />} value={post.shares_count} label="Split" />
                                    <Metric icon={<Eye size={14} />} value={post.reach_count} label="Eyes" />
                                </div>

                                {/* Actions */}
                                <div className="flex items-center justify-between mt-auto">
                                    {post.linked_to_id ? (
                                        <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400 font-black text-[10px] bg-indigo-50 dark:bg-indigo-900/20 px-3 py-1.5 rounded-full border border-indigo-200 dark:border-indigo-800 uppercase tracking-widest">
                                            <Sparkles size={10} />
                                            Linked: {post.linked_to_id}
                                        </div>
                                    ) : (
                                        <button
                                            onClick={() => handleLink(post.external_post_id)}
                                            className="text-[10px] font-black uppercase tracking-widest text-gray-500 hover:text-indigo-600 flex items-center gap-2 bg-gray-100 dark:bg-gray-700 px-4 py-2 rounded-full transition-all hover:scale-105"
                                        >
                                            <Plus size={10} />
                                            Link to ERP
                                        </button>
                                    )}
                                    <a
                                        href={post.post_url}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="p-2.5 bg-gray-50 dark:bg-gray-700 rounded-xl text-gray-400 hover:text-indigo-600 transition-all border border-gray-100 dark:border-gray-600 shadow-sm"
                                    >
                                        <ExternalLink size={18} />
                                    </a>
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Empty State */}
            {filteredPosts.length === 0 && !isLoading && (
                <div className="bg-white dark:bg-gray-800 rounded-[40px] p-24 text-center border-2 border-dashed border-gray-100 dark:border-gray-700">
                    <div className="inline-flex p-6 bg-gray-50 dark:bg-gray-700/50 rounded-full mb-6">
                        <Filter size={48} className="text-gray-300 dark:text-gray-600" />
                    </div>
                    <h3 className="text-2xl font-black text-gray-900 dark:text-white mb-2">Library Empty</h3>
                    <p className="text-gray-500 dark:text-gray-400 max-w-sm mx-auto">
                        No posts match your filters. Sync your connections or try a different platform.
                    </p>
                </div>
            )}
        </div>
    );
};

const PlatformTab = ({ active, icon, label, onClick }) => (
    <button
        onClick={onClick}
        className={`px-5 py-2 rounded-xl text-[10px] font-black transition-all flex items-center gap-2 uppercase tracking-widest ${active
            ? 'bg-white dark:bg-gray-800 text-indigo-600 shadow-lg shadow-indigo-500/10 scale-105'
            : 'text-gray-400 hover:text-gray-600 dark:hover:text-gray-200'
            }`}
    >
        {icon}
        {label}
    </button>
);

const Metric = ({ icon, value, label }) => (
    <div className="flex flex-col items-center gap-1">
        <div className="text-gray-400 group-hover:scale-110 transition-transform">{icon}</div>
        <span className="text-[11px] font-black dark:text-white">{(value || 0).toLocaleString()}</span>
        <span className="text-[8px] font-black text-gray-300 dark:text-gray-600 uppercase tracking-tighter leading-none">{label}</span>
    </div>
);

const getPlatformIcon = (platform, size = 20, color = 'text-gray-400') => {
    switch (platform) {
        case 'facebook': return <Facebook size={size} className={color} fill={platform === 'facebook' ? 'currentColor' : 'none'} />;
        case 'instagram': return <Instagram size={size} className={color} />;
        case 'tiktok': return <Video size={size} className={color} />;
        default: return <RefreshCw size={size} className={color} />;
    }
};

const getPlatformColor = (platform) => {
    switch (platform) {
        case 'facebook': return 'bg-blue-600/90';
        case 'instagram': return 'bg-gradient-to-tr from-yellow-500/90 via-pink-500/90 to-purple-600/90';
        case 'tiktok': return 'bg-black/90';
        default: return 'bg-gray-600/90';
    }
};

export default ContentLibrary;
