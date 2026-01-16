import React, { useState, useEffect } from 'react';
import { db } from '../../../backend/Firebase';
import { collection, addDoc, serverTimestamp, doc, updateDoc, increment, getDocs, query, where } from 'firebase/firestore';
import { useUserAuth } from '../../../contexts/UserAuth';
import { Star, Send, AlertCircle, CheckCircle2, MessageSquare } from 'lucide-react';

function ReviewForm({ productId, productName, onSuccess }) {
  const { user } = useUserAuth();
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [comment, setComment] = useState("");
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [alreadyReviewed, setAlreadyReviewed] = useState(false);

  // Check if user has already reviewed this product to prevent spam
  useEffect(() => {
    const checkExistingReview = async () => {
      if (!user || !productId) return;
      const q = query(
        collection(db, "reviews"), 
        where("productId", "==", productId), 
        where("userId", "==", user.uid)
      );
      const snapshot = await getDocs(q);
      if (!snapshot.empty) setAlreadyReviewed(true);
    };
    checkExistingReview();
  }, [user, productId]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!user) return;
    if (rating === 0) return;

    setLoading(true);
    try {
      // 1. Post to 'reviews' collection
      await addDoc(collection(db, "reviews"), {
        productId,
        productName,
        userId: user.uid,
        // Using your specific user metadata fields
        userName: user.displayName || user.firstName || "Fashion Enthusiast",
        userPhoto: user.photoURL || "",
        rating: Number(rating),
        comment: comment.trim(),
        createdAt: serverTimestamp(),
        status: "approved" // You can add moderation logic later
      });

      // 2. Update the main Product document counters
      const productRef = doc(db, "products", productId);
      await updateDoc(productRef, {
        reviewCount: increment(1),
        // Note: Moving average rating calculation usually happens in Cloud Functions 
        // or the Context, but we increment count here for immediate UI feedback.
      });

      setSubmitted(true);
      if (onSuccess) setTimeout(() => onSuccess(), 2000);
    } catch (error) {
      console.error("Firestore Error:", error);
      alert("Submission failed. Please check connection.");
    } finally {
      setLoading(false);
    }
  };

  if (alreadyReviewed) {
    return (
      <div className="bg-gray-50 p-8 rounded-[2rem] border border-gray-100 text-center">
        <MessageSquare className="mx-auto text-gray-300 mb-2" size={24} />
        <p className="text-[10px] font-black uppercase text-gray-400 tracking-widest">
          You have already reviewed this piece.
        </p>
      </div>
    );
  }

  if (submitted) {
    return (
      <div className="bg-emerald-50 p-8 rounded-[2rem] border border-emerald-100 text-center animate-in fade-in zoom-in duration-500">
        <div className="w-16 h-16 bg-emerald-500 rounded-full flex items-center justify-center mx-auto mb-4 text-white shadow-lg shadow-emerald-200">
          <CheckCircle2 size={32} />
        </div>
        <h3 className="text-xl font-black uppercase italic tracking-tighter">Review Shared</h3>
        <p className="text-emerald-600 text-[10px] font-bold uppercase mt-2 tracking-widest italic">Thank you for your contribution</p>
      </div>
    );
  }

  return (
    <div className="bg-white p-8 rounded-[2.5rem] border border-gray-100 shadow-sm relative overflow-hidden">
      {/* Background Accent */}
      <div className="absolute top-0 right-0 p-4 opacity-[0.03] pointer-events-none">
        <Star size={120} className="rotate-12" />
      </div>

      <header className="mb-8 relative">
        <h3 className="text-3xl font-black uppercase italic tracking-tighter">Rate the <span className="text-orange-500">Experience</span></h3>
        <p className="text-gray-400 text-[10px] font-black uppercase tracking-[0.2em] mt-1 italic">Product: {productName}</p>
      </header>

      <form onSubmit={handleSubmit} className="space-y-8">
        {/* STAR RATING */}
        <div className="space-y-3">
          <div className="flex justify-between items-center">
            <span className="text-[10px] font-black uppercase text-gray-400 tracking-widest ml-1">Overall Rating</span>
            {rating > 0 && (
                <span className="text-[10px] font-black text-orange-500 uppercase">{rating} / 5 Stars</span>
            )}
          </div>
          <div className="flex gap-3 bg-gray-50 p-4 rounded-2xl justify-center">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                className="transition-transform active:scale-75 hover:scale-110"
                onClick={() => setRating(star)}
                onMouseEnter={() => setHover(star)}
                onMouseLeave={() => setHover(0)}
              >
                <Star
                  size={36}
                  className={`transition-all duration-300 ${
                    star <= (hover || rating) 
                    ? "fill-orange-400 text-orange-400 drop-shadow-[0_0_8px_rgba(251,146,60,0.4)]" 
                    : "text-gray-200 fill-transparent"
                  }`}
                  strokeWidth={1.5}
                />
              </button>
            ))}
          </div>
        </div>

        {/* FEEDBACK TEXT */}
        <div className="space-y-2">
          <div className="flex justify-between items-center ml-1">
            <label className="text-[10px] font-black uppercase text-gray-400 tracking-widest">Your Narrative</label>
            <span className={`text-[9px] font-bold ${comment.length > 200 ? 'text-orange-500' : 'text-gray-300'}`}>
                {comment.length} characters
            </span>
          </div>
          <textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            required
            minLength={10}
            placeholder="Tell us about the fit, the quality, or the style..."
            className="w-full px-6 py-5 rounded-[1.5rem] bg-gray-50 border-2 border-transparent focus:bg-white focus:border-black outline-none transition-all text-sm font-medium leading-relaxed placeholder:text-gray-300"
            rows="4"
          />
        </div>

        {/* SUBMIT */}
        <button
          type="submit"
          disabled={loading || !user || rating === 0}
          className="w-full bg-black text-white py-6 rounded-[1.5rem] font-black uppercase tracking-[0.2em] text-[11px] flex items-center justify-center gap-3 hover:bg-orange-600 transition-all disabled:bg-gray-100 disabled:text-gray-400 active:scale-95 shadow-2xl shadow-black/10"
        >
          {loading ? "Authenticating..." : "Publish Review"} 
          {!loading && <Send size={16} />}
        </button>

        {!user && (
          <div className="flex items-center gap-2 text-red-500 justify-center bg-red-50 p-3 rounded-xl border border-red-100">
            <AlertCircle size={14} />
            <span className="text-[9px] font-black uppercase tracking-widest">Sign in required to submit</span>
          </div>
        )}
      </form>
    </div>
  );
}

export default ReviewForm;