'use client';

import React, { useState } from 'react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { BLOG_POSTS, BlogPost } from '@/data/protocolData';
import { UsualLogo, DashboardIsometricArt } from '@/components/ui/ProtocolIcons';

const BLOG_CATEGORIES = [
  'All Categories',
  'Announcement',
  'Product',
  'Governance',
  'Education',
  'Security',
] as const;

export default function BlogPage() {
  const [selectedCategory, setSelectedCategory] = useState<string>('All Categories');
  const [activePost, setActivePost] = useState<BlogPost | null>(null);

  const filteredPosts = BLOG_POSTS.filter(
    (p) => selectedCategory === 'All Categories' || p.category === selectedCategory
  );

  return (
    <div className="min-h-screen bg-[#050507] text-[#141414]">
      <Header />

      {/* Rounded Architectural Grid Canvas matching usual.money/blog */}
      <main className="bg-[#F6F6F9] rounded-t-[40px] min-h-screen pb-24 relative overflow-hidden">
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-[420px] opacity-45"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(168,85,247,0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(168,85,247,0.08) 1px, transparent 1px)',
            backgroundSize: '48px 48px',
          }}
        />

        <div className="relative z-10 mx-auto max-w-[1260px] px-6 lg:px-10 pt-16 sm:pt-20">
          {/* Heading matching site_settle_blog.png */}
          <div className="max-w-3xl">
            <p className="text-sm font-medium text-purple-600">Blog</p>
            <h1 className="text-4xl sm:text-6xl font-bold tracking-[-0.03em] text-[#141414] mt-2">
              News, insights and more
            </h1>
            <p className="text-base sm:text-lg text-zinc-500 mt-4">
              Learn more about Usual & FTUSDT, our approach to RWA stablecoins, and the latest updates from our engineering team.
            </p>
          </div>

          {/* Category Filter Bar */}
          <div className="mt-10 flex flex-wrap items-center gap-2">
            {BLOG_CATEGORIES.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-4 py-1.5 rounded-full text-xs font-medium border transition-all ${
                    active
                      ? 'bg-[#141414] text-white border-[#141414]'
                      : 'bg-white text-zinc-600 border-zinc-300 hover:border-zinc-400'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          {/* Featured Blog Cards matching site_settle_blog.png */}
          <div className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredPosts.map((post) => (
              <article
                key={post.slug}
                onClick={() => setActivePost(post)}
                className="group cursor-pointer flex flex-col justify-between"
              >
                <div>
                  {/* Isometric Artwork Cover Card */}
                  <div
                    className={`relative h-56 rounded-[24px] p-6 overflow-hidden border flex flex-col justify-between transition-transform group-hover:-translate-y-1 ${
                      post.theme === 'dark'
                        ? 'bg-[#09090D] text-white border-zinc-800 shadow-lg'
                        : 'bg-white text-[#141414] border-zinc-200/90 shadow-sm'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-mono uppercase tracking-wider px-2.5 py-0.5 rounded-full border border-current/20 opacity-75">
                        {post.category}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <UsualLogo className="w-3.5 h-3.5" dark={post.theme !== 'dark'} />
                        <span className="text-[10px] font-semibold tracking-[0.18em] uppercase">
                          USUAL
                        </span>
                      </div>
                    </div>

                    <div className="relative z-10 flex items-end justify-between gap-3">
                      <div className="max-w-[65%]">
                        <p className="text-xl font-bold leading-tight">
                          {post.badgeText.split(' ').slice(0, -2).join(' ')}{' '}
                          <span className="text-purple-500">
                            {post.badgeText.split(' ').slice(-2).join(' ')}
                          </span>
                        </p>
                      </div>
                      <div className="w-36 h-24 opacity-90 -mr-4 -mb-4">
                        <DashboardIsometricArt />
                      </div>
                    </div>
                  </div>

                  {/* Meta & Copy */}
                  <div className="mt-5 px-1">
                    <div className="flex items-center gap-3 text-xs font-semibold text-zinc-700">
                      <span>{post.date}</span>
                      <span className="text-zinc-300">•</span>
                      <span className="text-zinc-500 font-normal">{post.readTime}</span>
                    </div>
                    <h2 className="text-xl font-bold text-[#141414] mt-2 group-hover:text-purple-600 transition-colors leading-snug">
                      {post.title}
                    </h2>
                    <p className="text-sm text-zinc-500 mt-2.5 leading-relaxed">{post.summary}</p>
                  </div>
                </div>

                <div className="mt-4 px-1">
                  <span className="text-xs font-semibold text-purple-600 group-hover:underline">
                    Read full article →
                  </span>
                </div>
              </article>
            ))}
          </div>
        </div>

        {/* Article Reader Modal */}
        {activePost && (
          <div
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setActivePost(null)}
          >
            <div
              className="bg-white rounded-3xl max-w-2xl w-full p-8 shadow-2xl border border-zinc-200 max-h-[85vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between pb-4 border-b border-zinc-100">
                <div className="flex items-center gap-2 text-xs font-medium text-purple-600">
                  <span>{activePost.category}</span>
                  <span>•</span>
                  <span>{activePost.date}</span>
                  <span>•</span>
                  <span>{activePost.readTime}</span>
                </div>
                <button
                  onClick={() => setActivePost(null)}
                  className="w-8 h-8 rounded-full bg-zinc-100 hover:bg-zinc-200 flex items-center justify-center text-sm"
                >
                  ✕
                </button>
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#141414] mt-5 leading-tight">
                {activePost.title}
              </h2>
              <div className="mt-6 space-y-4 text-base text-zinc-700 leading-relaxed">
                {activePost.content.map((para, i) => (
                  <p key={i}>{para}</p>
                ))}
              </div>
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}

