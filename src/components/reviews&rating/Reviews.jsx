import React, { useState } from 'react';
import ViewReviews from './helpers/ViewReviews';
import ReviewForm from './helpers/ReviewForm';
import { Plus, X, MessageCircleHeart, Sparkles } from 'lucide-react';

function Reviews({ productId, productName }) {
  const [showForm, setShowForm] = useState(false);

  // Smooth handle for after a review is posted
  const handleReviewSuccess = () => {
    setTimeout(() => {
      setShowForm(false);
      // Optional: Scroll to top of reviews list to see the new post
      window.scrollTo({ top: document.getElementById('reviews-list').offsetTop - 100, behavior: 'smooth' });
    }, 2000);
  };

  return (
    <div id="reviews-list" className="mt-32 pt-20 border-t border-gray-100 bg-white">
      <div className="max-w-7xl mx-auto px-4">
        
        {/* SECTION HEADER */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-20 gap-8">
          <div className="space-y-3">
            <header className="flex items-center gap-2 text-orange-500 font-black uppercase tracking-[0.3em] text-[10px]">
              <Sparkles size={14} className="animate-pulse" /> Global Community Feed
            </header>
            <h2 className="text-6xl font-black text-gray-900 leading-[0.85] tracking-tighter italic uppercase">
              Stories & <br />
              <span className="text-gray-200">User Feedback</span>
            </h2>
          </div>

          {/* TOGGLE BUTTON */}
          <button 
            onClick={() => setShowForm(!showForm)}
            className={`group flex items-center gap-4 px-10 py-5 rounded-2xl font-black uppercase text-[11px] tracking-[0.2em] transition-all active:scale-95 shadow-2xl ${
              showForm 
              ? "bg-gray-100 text-gray-400 hover:bg-gray-200" 
              : "bg-black text-white hover:bg-orange-600 shadow-black/20"
            }`}
          >
            {showForm ? (
              <><X size={16} /> Cancel Review</>
            ) : (
              <><Plus size={16} className="group-hover:rotate-90 transition-transform" /> Share Your Story</>
            )}
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-16 items-start">
          
          {/* LEFT/MAIN: REVIEW LIST */}
          <div className={`transition-all duration-700 ease-in-out ${showForm ? 'lg:col-span-7 opacity-40 grayscale-[0.5]' : 'lg:col-span-12 opacity-100'}`}>
             <ViewReviews productId={productId} />
          </div>

          {/* RIGHT: FLOATING FORM */}
          {showForm && (
            <div className="lg:col-span-5 animate-in slide-in-from-bottom-10 lg:slide-in-from-right-10 duration-500 sticky top-10">
              <div className="relative">
                {/* Decorative Element */}
                <div className="absolute -top-6 -right-6 w-24 h-24 bg-orange-100 rounded-full blur-3xl opacity-50 -z-10" />
                
                <ReviewForm 
                  productId={productId} 
                  productName={productName} 
                  onSuccess={handleReviewSuccess}
                />
                
                {/* Brand Encouragement Card */}
                <div className="mt-8 p-10 bg-gray-900 rounded-[2.5rem] shadow-2xl shadow-black/20 relative overflow-hidden">
                  <div className="absolute top-0 right-0 p-6 opacity-10">
                    <MessageCircleHeart size={80} className="text-white" />
                  </div>
                  <p className="text-gray-400 text-xs font-bold leading-relaxed italic relative z-10">
                    "Every review helps us bridge the gap between Sydney design and Nepalese craftsmanship. We don't just sell clothes; we build a narrative together."
                  </p>
                  <div className="mt-6 flex items-center gap-3">
                    <div className="h-[1px] w-8 bg-orange-500" />
                    <p className="text-[10px] font-black uppercase tracking-[0.3em] text-white">Nepsay Boutique</p>
                  </div>
                </div>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}

export default Reviews;