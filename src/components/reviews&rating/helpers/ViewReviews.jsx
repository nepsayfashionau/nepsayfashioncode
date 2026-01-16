import React, { useEffect, useState } from 'react';
import { db } from '../../../backend/Firebase';
import { collection, query, where, orderBy, onSnapshot } from 'firebase/firestore';
import { Star, User, Calendar, MessageSquare, Info } from 'lucide-react';

function ViewReviews({ productId }) {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [visibleCount, setVisibleCount] = useState(4); // Limit initial view

  useEffect(() => {
    if (!productId) return;

    const q = query(
      collection(db, "reviews"),
      where("productId", "==", productId),
      orderBy("createdAt", "desc")
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const reviewData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setReviews(reviewData);
      setLoading(false);
    }, (error) => {
      console.error("Firestore Error:", error);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [productId]);

  const averageRating = reviews.length > 0 
    ? (reviews.reduce((acc, item) => acc + item.rating, 0) / reviews.length).toFixed(1)
    : 0;

  if (loading) return (
    <div className="py-20 text-center space-y-4">
      <div className="w-8 h-8 border-2 border-black border-t-transparent rounded-full animate-spin mx-auto"></div>
      <p className="text-[10px] font-black uppercase tracking-widest text-gray-400">Syncing Feed...</p>
    </div>
  );

  return (
    <div className="space-y-12">
      {/* HEADER SECTION */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end border-b border-gray-100 pb-10 gap-8">
        <div className="space-y-1">
          <h3 className="text-4xl font-black uppercase italic tracking-tighter">
            Community <span className="text-orange-500">Insights</span>
          </h3>
          <p className="text-gray-400 text-[10px] font-black uppercase tracking-[0.2em] flex items-center gap-2">
            <Info size={12} /> Based on {reviews.length} authentic interactions
          </p>
        </div>
        
        <div className="bg-black text-white p-6 rounded-3xl flex items-center gap-6 shadow-xl shadow-black/5">
          <div className="text-center border-r border-white/10 pr-6">
             <p className="text-3xl font-black italic leading-none">{averageRating}</p>
             <p className="text-[8px] font-black uppercase tracking-widest mt-2 opacity-50">Avg Score</p>
          </div>
          <div className="flex flex-col gap-1">
            <div className="flex gap-0.5">
              {[1, 2, 3, 4, 5].map((s) => (
                <Star key={s} size={14} className={s <= Math.round(averageRating) ? "fill-orange-400 text-orange-400" : "text-gray-700"} />
              ))}
            </div>
            <p className="text-[9px] font-black uppercase tracking-widest text-orange-400">Quality Verified</p>
          </div>
        </div>
      </div>

      {/* REVIEWS GRID */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {reviews.length > 0 ? (
          <>
            {reviews.slice(0, visibleCount).map((review) => (
              <div key={review.id} className="group bg-white p-8 rounded-[2.5rem] border border-gray-100 hover:border-black transition-all duration-500 flex flex-col justify-between shadow-sm hover:shadow-xl hover:shadow-black/5">
                <div>
                  <div className="flex justify-between items-start mb-6">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-2xl bg-gray-50 border border-gray-100 flex items-center justify-center overflow-hidden group-hover:scale-110 transition-transform">
                        {review.userPhoto ? (
                          <img src={review.userPhoto} alt="" className="w-full h-full object-cover" />
                        ) : (
                          <User size={20} className="text-gray-300" />
                        )}
                      </div>
                      <div>
                        <p className="text-xs font-black uppercase tracking-tight text-gray-900">{review.userName}</p>
                        <div className="flex gap-0.5 mt-1">
                          {[1, 2, 3, 4, 5].map((s) => (
                            <Star key={s} size={10} className={s <= review.rating ? "fill-black text-black" : "text-gray-100"} />
                          ))}
                        </div>
                      </div>
                    </div>
                    <span className="text-[9px] font-bold text-gray-300 uppercase flex items-center gap-1.5 whitespace-nowrap bg-gray-50 px-3 py-1.5 rounded-full">
                      <Calendar size={10} /> 
                      {review.createdAt ? review.createdAt.toDate().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : "Just now"}
                    </span>
                  </div>
                  
                  <blockquote className="text-gray-500 text-sm leading-relaxed font-medium italic relative pl-4 border-l-2 border-orange-100 group-hover:border-orange-500 transition-colors">
                    "{review.comment}"
                  </blockquote>
                </div>

                <div className="mt-8 flex justify-between items-center">
                  <span className="text-[9px] font-black text-emerald-600 uppercase tracking-widest flex items-center gap-1.5 bg-emerald-50 px-4 py-2 rounded-full">
                    <MessageSquare size={10} /> Verified Purchase
                  </span>
                </div>
              </div>
            ))}
          </>
        ) : (
          <div className="col-span-full py-24 bg-gray-50 rounded-[3rem] border-2 border-dashed border-gray-200 flex flex-col items-center justify-center text-center">
            <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center mb-6 shadow-sm">
                <Star size={32} className="text-gray-200" />
            </div>
            <p className="text-sm font-black uppercase text-gray-900 tracking-widest">No Narrative Yet</p>
            <p className="text-[10px] text-gray-400 uppercase mt-2 max-w-[200px] leading-loose">Be the first to share your experience with this piece.</p>
          </div>
        )}
      </div>

      {/* VIEW MORE ACTION */}
      {reviews.length > visibleCount && (
        <div className="flex justify-center pt-8">
          <button 
            onClick={() => setVisibleCount(prev => prev + 4)}
            className="px-10 py-4 rounded-full border-2 border-black text-[10px] font-black uppercase tracking-widest hover:bg-black hover:text-white transition-all active:scale-95"
          >
            Load More Stories ({reviews.length - visibleCount})
          </button>
        </div>
      )}
    </div>
  );
}

export default ViewReviews;