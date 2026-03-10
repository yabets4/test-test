import React, { useState, useMemo } from 'react';
import { useTikTokPosts, useSyncTikTokPosts, useLinkTikTokPost } from '../../../hooks/useTikTokAds';
import { RefreshCw, Link, ExternalLink, Heart, MessageCircle, Share2, Play, Search, TrendingUp, Plus, Sparkles } from 'lucide-react';

const TikTokContent = () => {
    const { data: posts, isLoading } = useTikTokPosts();
    const syncMutation = useSyncTikTokPosts();
    const linkMutation = useLinkTikTokPost();
    const [searchTerm, setSearchTerm] = useState('');

    const filteredPosts = useMemo(() => {
        const list = Array.isArray(posts) ? posts : [];
        return list.filter(p =>
            p.content?.toLowerCase().includes(searchTerm.toLowerCase())
        );
    }, [posts, searchTerm]);

    const handleLink = (postId) => {
        const type = prompt("Link to (Lead/Product/Project)?", "Product");
        if (!type) return;
        const id = prompt(`Enter ${type} ID:`);
        if (!id) return;
        linkMutation.mutate({ externalPostId: postId, linkedToType: type, linkedToId: id });
    };

    if (isLoading) return (
        <div className="flex justify-center items-center p-20">
            <div className="relative">
                <RefreshCw className="animate-spin w-12 h-12 text-pink-500" />
                <div className="absolute inset-0 animate-ping">
                    <RefreshCw className="w-12 h-12 text-pink-300 opacity-20" />
                </div>
            </div>
        </div>
    );

    return (
        <div className="space-y-8">
            {/* Toolbar */}
            <div className="relative group">
                <div className="absolute -inset-0.5 bg-gradient-to-r from-pink-600 to-purple-600 rounded-3xl opacity-0 group-hover:opacity-10 blur transition duration-500"></div>
                <div className="relative flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 bg-white dark:bg-gray-800 p-6 rounded-3xl shadow-xl border border-gray-100 dark:border-gray-700">
                    <div className="flex items-center gap-4 w-full lg:w-auto">
                        <div className="p-3 bg-pink-500/10 rounded-xl">
                            <Video className="w-6 h-6 text-pink-600" />
                        </div>
                        <div>
                            <h4 className="text-xl font-black text-gray-900 dark:text-white">Organic Content</h4>
                            <p className="text-xs text-gray-500 dark:text-gray-400">Manage your native TikTok video performance</p>
                        </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-4 w-full lg:w-auto">
                        {/* Search */}
                        <div className="relative flex-1 lg:w-80">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                            <input
                                type="text"
                                placeholder="Search videos..."
                                className="pl-12 pr-4 py-3 w-full bg-gray-50 dark:bg-gray-900 border-2 border-gray-200 dark:border-gray-700 rounded-2xl text-sm focus:border-pink-500 focus:ring-4 focus:ring-pink-500/10 outline-none dark:text-white transition-all font-medium"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>

                        <button
                            onClick={() => syncMutation.mutate()}
                            disabled={syncMutation.isPending}
                            className="flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-pink-600 to-purple-600 text-white rounded-2xl hover:from-pink-700 hover:to-purple-700 transition-all shadow-lg shadow-pink-500/30 font-bold disabled:opacity-50"
                        >
                            <RefreshCw size={18} className={syncMutation.isPending ? 'animate-spin' : ''} />
                            Sync Feed
                        </button>
                    </div>
                </div>
            </div>

            {/* Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {filteredPosts.map((post) => (
                    <div key={post.external_post_id} className="group relative">
                        <div className="absolute -inset-0.5 bg-gradient-to-r from-pink-600 to-purple-600 rounded-3xl opacity-0 group-hover:opacity-20 blur transition duration-500"></div>
                        <div className="relative bg-white dark:bg-gray-800 rounded-3xl shadow-lg border border-gray-100 dark:border-gray-700 overflow-hidden hover:shadow-2xl transition-all duration-500 flex flex-col h-full">
                            {/* Video Preview */}
                            <div className="relative h-80 bg-black overflow-hidden group/preview">
                                {post.media_url ? (
                                    <img
                                        src={post.media_url}
                                        alt="TikTok Thumbnail"
                                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110 opacity-70 group-hover:opacity-90"
                                    />
                                ) : (
                                    <div className="w-full h-full flex flex-col items-center justify-center text-gray-700 gap-3 p-8 text-center">
                                        <Play size={48} className="text-pink-500 opacity-20" />
                                    </div>
                                )}

                                {/* Overlay Actions */}
                                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover/preview:opacity-100 transition-opacity flex items-center justify-center">
                                    <a
                                        href={post.post_url}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="p-4 bg-white/20 backdrop-blur-xl border border-white/30 rounded-full text-white hover:scale-110 transition-transform"
                                    >
                                        <Play size={32} fill="currentColor" />
                                    </a>
                                </div>

                                {/* Trending Badge */}
                                {(post.likes_count > 1000 || post.shares_count > 100) && (
                                    <div className="absolute top-4 right-4">
                                        <div className="flex items-center gap-1.5 px-3 py-1.5 bg-pink-500/90 backdrop-blur-md rounded-full border border-white/20 shadow-lg">
                                            <TrendingUp size={12} className="text-white" />
                                            <span className="text-xs font-black text-white">Viral</span>
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* Content */}
                            <div className="p-6 flex-1 flex flex-col">
                                <p className="text-gray-700 dark:text-gray-200 text-sm font-medium line-clamp-2 mb-6 h-10 italic leading-relaxed">
                                    "{post.content || "Discover the latest trends..."}"
                                </p>

                                {/* Metrics */}
                                <div className="grid grid-cols-3 gap-2 py-4 border-y border-gray-100 dark:border-gray-700 mb-6 bg-gradient-to-r from-pink-50/50 to-transparent dark:from-pink-900/10 -mx-6 px-6">
                                    <PostMetric icon={<Heart size={14} className="text-pink-500" />} value={post.likes_count} label="Hearts" />
                                    <PostMetric icon={<MessageCircle size={14} className="text-blue-400" />} value={post.comments_count} label="Speech" />
                                    <PostMetric icon={<Share2 size={14} className="text-emerald-400" />} value={post.shares_count} label="Swirls" />
                                </div>

                                {/* Actions */}
                                <div className="flex items-center justify-between mt-auto">
                                    {post.linked_to_id ? (
                                        <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 font-black text-[10px] bg-emerald-50 dark:bg-emerald-900/20 px-3 py-1.5 rounded-full border border-emerald-200 dark:border-emerald-800 uppercase tracking-wider">
                                            <Sparkles size={10} />
                                            Linked to {post.linked_to_id}
                                        </div>
                                    ) : (
                                        <button
                                            onClick={() => handleLink(post.external_post_id)}
                                            className="text-[10px] font-black uppercase tracking-wider text-gray-500 hover:text-pink-600 dark:hover:text-pink-400 flex items-center gap-2 bg-gray-100 dark:bg-gray-700 px-4 py-2 rounded-full transition-all hover:scale-105"
                                        >
                                            <Plus size={10} />
                                            Link to ERP
                                        </button>
                                    )}
                                    <a
                                        href={post.post_url}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="p-2 bg-gray-50 dark:bg-gray-700 rounded-lg text-gray-400 hover:text-pink-600 transition-all border border-gray-100 dark:border-gray-600 shadow-sm"
                                    >
                                        <ExternalLink size={16} />
                                    </a>
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

const PostMetric = ({ icon, value, label }) => (
    <div className="flex flex-col items-center">
        <div className="flex items-center gap-1.5 mb-1">
            {icon}
            <span className="text-sm font-black dark:text-white">{(value || 0).toLocaleString()}</span>
        </div>
        <span className="text-[9px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-widest">{label}</span>
    </div>
);

export default TikTokContent;
