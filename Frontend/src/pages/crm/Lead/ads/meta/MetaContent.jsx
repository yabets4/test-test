import React, { useState, useMemo } from 'react';
import { useMetaPosts, useSyncMetaPosts, usePublishMetaPost, useLinkMetaPost } from '../../../hooks/useMetaAds';
import { RefreshCw, Plus, Link, ExternalLink, ThumbsUp, MessageCircle, Share2, Eye, Facebook, Instagram, Search, Sparkles, TrendingUp } from 'lucide-react';

const MetaContent = () => {
    const { data: posts, isLoading } = useMetaPosts();
    const syncMutation = useSyncMetaPosts();
    const publishMutation = usePublishMetaPost();
    const linkMutation = useLinkMetaPost();

    const [filterPlatform, setFilterPlatform] = useState('all'); // all, facebook, instagram
    const [searchTerm, setSearchTerm] = useState('');
    const [isPublishModalOpen, setIsPublishModalOpen] = useState(false);
    const [publishData, setPublishData] = useState({ message: '', link: '' });

    const filteredPosts = useMemo(() => {
        if (!posts) return [];
        return posts.filter(p => {
            const matchesPlatform = filterPlatform === 'all' || p.platform === filterPlatform;
            const matchesSearch = p.content?.toLowerCase().includes(searchTerm.toLowerCase());
            return matchesPlatform && matchesSearch;
        });
    }, [posts, filterPlatform, searchTerm]);

    const handlePublish = async (e) => {
        e.preventDefault();
        try {
            await publishMutation.mutateAsync(publishData);
            setIsPublishModalOpen(false);
            setPublishData({ message: '', link: '' });
        } catch (err) { }
    };

    const handleLinkProduct = (postId) => {
        const productId = prompt("Enter Product Name or ID to link:");
        if (!productId) return;
        linkMutation.mutate({ externalPostId: postId, linkedToType: 'Product', linkedToId: productId });
    };

    if (isLoading) return (
        <div className="flex justify-center items-center p-20">
            <div className="relative">
                <RefreshCw className="animate-spin w-12 h-12 text-blue-500" />
                <div className="absolute inset-0 animate-ping">
                    <RefreshCw className="w-12 h-12 text-blue-300 opacity-20" />
                </div>
            </div>
        </div>
    );

    return (
        <div className="space-y-8">
            {/* Toolbar */}
            <div className="relative group">
                <div className="absolute -inset-0.5 bg-gradient-to-r from-blue-600 to-purple-600 rounded-3xl opacity-0 group-hover:opacity-10 blur transition duration-500"></div>
                <div className="relative flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 bg-white dark:bg-gray-800 p-6 rounded-3xl shadow-xl border border-gray-100 dark:border-gray-700">
                    <div className="flex flex-wrap items-center gap-4 w-full lg:w-auto">
                        {/* Platform Filter */}
                        <div className="flex bg-gray-100 dark:bg-gray-900 p-1.5 rounded-2xl shadow-inner">
                            <FilterBtn active={filterPlatform === 'all'} label="All" onClick={() => setFilterPlatform('all')} />
                            <FilterBtn active={filterPlatform === 'facebook'} icon={<Facebook size={14} />} label="Facebook" onClick={() => setFilterPlatform('facebook')} />
                            <FilterBtn active={filterPlatform === 'instagram'} icon={<Instagram size={14} />} label="Instagram" onClick={() => setFilterPlatform('instagram')} />
                        </div>

                        {/* Search */}
                        <div className="relative flex-1 lg:w-80">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                            <input
                                type="text"
                                placeholder="Search posts..."
                                className="pl-12 pr-4 py-3 w-full bg-gray-50 dark:bg-gray-900 border-2 border-gray-200 dark:border-gray-700 rounded-2xl text-sm focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 outline-none dark:text-white transition-all font-medium"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>
                    </div>

                    {/* Actions */}
                    <div className="flex gap-3 w-full lg:w-auto">
                        <button
                            onClick={() => syncMutation.mutate()}
                            disabled={syncMutation.isPending}
                            className="flex-1 lg:flex-none flex items-center justify-center gap-2 px-6 py-3 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 border-2 border-gray-200 dark:border-gray-700 rounded-2xl hover:bg-gray-50 dark:hover:bg-gray-700 transition-all font-bold disabled:opacity-50"
                        >
                            <RefreshCw size={18} className={syncMutation.isPending ? 'animate-spin' : ''} />
                            Sync Data
                        </button>
                        <button
                            onClick={() => setIsPublishModalOpen(true)}
                            className="flex-1 lg:flex-none flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-2xl hover:from-blue-700 hover:to-purple-700 transition-all shadow-lg shadow-blue-500/30 font-bold"
                        >
                            <Plus size={18} />
                            Create Post
                        </button>
                    </div>
                </div>
            </div>

            {/* Posts Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {filteredPosts.map((post) => (
                    <div key={post.external_post_id} className="group relative">
                        <div className="absolute -inset-0.5 bg-gradient-to-r from-blue-600 to-purple-600 rounded-3xl opacity-0 group-hover:opacity-20 blur transition duration-500"></div>
                        <div className="relative bg-white dark:bg-gray-800 rounded-3xl shadow-lg border border-gray-100 dark:border-gray-700 overflow-hidden hover:shadow-2xl transition-all duration-500">
                            {/* Image */}
                            <div className="relative h-64 bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-900 dark:to-gray-800 overflow-hidden">
                                {post.media_url ? (
                                    <img
                                        src={post.media_url}
                                        alt="Post"
                                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                                    />
                                ) : (
                                    <div className="w-full h-full flex flex-col items-center justify-center text-gray-300 gap-3 p-8 text-center">
                                        {post.platform === 'facebook' ? <Facebook size={40} /> : <Instagram size={40} />}
                                        <span className="text-xs uppercase font-black opacity-50 tracking-widest">{post.platform} Post</span>
                                    </div>
                                )}

                                {/* Platform Badge */}
                                <div className="absolute top-4 left-4">
                                    <div className={`p-3 rounded-xl backdrop-blur-md border border-white/20 shadow-xl transition-transform group-hover:scale-110 ${post.platform === 'facebook'
                                            ? 'bg-blue-600/90'
                                            : 'bg-gradient-to-tr from-yellow-500/90 via-pink-500/90 to-purple-600/90'
                                        }`}>
                                        {post.platform === 'facebook' ? (
                                            <Facebook size={16} className="text-white" />
                                        ) : (
                                            <Instagram size={16} className="text-white" />
                                        )}
                                    </div>
                                </div>

                                {/* Trending Badge */}
                                {(post.likes_count > 100 || post.reach_count > 1000) && (
                                    <div className="absolute top-4 right-4">
                                        <div className="flex items-center gap-1.5 px-3 py-1.5 bg-orange-500/90 backdrop-blur-md rounded-full border border-white/20 shadow-lg">
                                            <TrendingUp size={12} className="text-white" />
                                            <span className="text-xs font-black text-white">Trending</span>
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* Content */}
                            <div className="p-6">
                                <p className="text-gray-600 dark:text-gray-300 text-sm line-clamp-2 mb-6 h-10 leading-relaxed">
                                    {post.content || <span className="italic opacity-50">Empty post caption...</span>}
                                </p>

                                {/* Metrics */}
                                <div className="flex items-center justify-between py-4 border-y border-gray-100 dark:border-gray-700 mb-6 bg-gradient-to-r from-gray-50/50 to-transparent dark:from-gray-900/30 -mx-6 px-6">
                                    <PostMetric icon={<ThumbsUp size={14} />} value={post.likes_count} />
                                    <PostMetric icon={<MessageCircle size={14} />} value={post.comments_count} />
                                    <PostMetric icon={<Share2 size={14} />} value={post.shares_count} />
                                    <PostMetric icon={<Eye size={14} />} value={post.reach_count} />
                                </div>

                                {/* Actions */}
                                <div className="flex items-center justify-between">
                                    {post.linked_to_id ? (
                                        <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 font-black text-xs bg-emerald-50 dark:bg-emerald-900/20 px-4 py-2 rounded-full border border-emerald-200 dark:border-emerald-800">
                                            <Link size={12} />
                                            {post.linked_to_id}
                                        </div>
                                    ) : (
                                        <button
                                            onClick={() => handleLinkProduct(post.external_post_id)}
                                            className="text-xs font-bold text-gray-500 hover:text-blue-600 dark:hover:text-blue-400 flex items-center gap-2 bg-gray-100 dark:bg-gray-700 px-4 py-2 rounded-full transition-all hover:scale-105"
                                        >
                                            <Plus size={12} />
                                            Link Product
                                        </button>
                                    )}
                                    <a
                                        href={post.post_url}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="p-2.5 bg-gray-50 dark:bg-gray-700 rounded-xl text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 transition-all hover:scale-110 border border-gray-100 dark:border-gray-600"
                                    >
                                        <ExternalLink size={18} />
                                    </a>
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Publish Modal */}
            {isPublishModalOpen && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-md z-[100] flex items-center justify-center p-4 animate-in fade-in duration-300">
                    <div className="bg-white dark:bg-gray-800 rounded-3xl w-full max-w-lg shadow-2xl overflow-hidden animate-in zoom-in duration-300">
                        {/* Modal Header */}
                        <div className="relative p-8 bg-gradient-to-br from-blue-600 to-purple-600 text-white overflow-hidden">
                            <div className="relative z-10">
                                <div className="flex items-center gap-3 mb-2">
                                    <Sparkles className="w-6 h-6" />
                                    <h3 className="text-2xl font-black">New Facebook Post</h3>
                                </div>
                                <p className="opacity-90 text-sm">Compose and publish directly to your Facebook Page feed</p>
                            </div>
                            <div className="absolute -bottom-6 -right-6 w-32 h-32 bg-white/10 rounded-full"></div>
                            <div className="absolute -top-6 -left-6 w-32 h-32 bg-white/10 rounded-full"></div>
                        </div>

                        {/* Modal Form */}
                        <form onSubmit={handlePublish} className="p-8 space-y-6">
                            <div>
                                <label className="block text-sm font-black text-gray-700 dark:text-gray-300 mb-2 uppercase tracking-wider">
                                    Post Message
                                </label>
                                <textarea
                                    required
                                    className="w-full bg-gray-50 dark:bg-gray-900 border-2 border-gray-200 dark:border-gray-700 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 rounded-2xl p-4 min-h-[140px] dark:text-white transition-all outline-none text-base resize-none"
                                    placeholder="Write something engaging..."
                                    value={publishData.message}
                                    onChange={(e) => setPublishData({ ...publishData, message: e.target.value })}
                                />
                            </div>

                            <div className="flex gap-4">
                                <button
                                    type="button"
                                    onClick={() => setIsPublishModalOpen(false)}
                                    className="px-6 py-3 rounded-2xl border-2 border-gray-200 dark:border-gray-700 font-bold dark:text-white flex-1 hover:bg-gray-50 dark:hover:bg-gray-700 transition-all"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={publishMutation.isPending}
                                    className="px-6 py-3 rounded-2xl bg-gradient-to-r from-blue-600 to-purple-600 text-white font-bold flex-1 hover:from-blue-700 hover:to-purple-700 transition-all shadow-lg shadow-blue-500/30 disabled:opacity-50"
                                >
                                    {publishMutation.isPending ? 'Publishing...' : 'Publish Now'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

const FilterBtn = ({ active, icon, label, onClick }) => (
    <button
        onClick={onClick}
        className={`px-4 py-2 rounded-xl text-xs font-black transition-all flex items-center gap-2 ${active
                ? 'bg-white dark:bg-gray-800 text-blue-600 dark:text-blue-400 shadow-md'
                : 'text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'
            }`}
    >
        {icon}
        {label}
    </button>
);

const PostMetric = ({ icon, value }) => (
    <div className="flex flex-col items-center gap-1">
        <div className="text-gray-400 group-hover:scale-110 transition-transform">{icon}</div>
        <span className="text-xs font-black dark:text-white">{(value || 0).toLocaleString()}</span>
    </div>
);

export default MetaContent;
