import React, { createContext, useContext, useState, useEffect } from 'react';
import { db } from '../backend/Firebase';
import { collection, onSnapshot, query, orderBy } from 'firebase/firestore';

const ReviewContext = createContext();

export const useReviewData = () => {
  const context = useContext(ReviewContext);
  if (!context) throw new Error("useReviewData must be used within a ReviewDataProvider");
  return context;
};

export function ReviewDataProvider({ children }) {
  const [allReviews, setAllReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Listen to ALL reviews in real-time
    const q = query(collection(db, "reviews"), orderBy("createdAt", "desc"));
    
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const reviews = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setAllReviews(reviews);
      setLoading(false);
    }, (error) => {
      console.error("Review Subscription Error:", error);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  // Helper: Get average rating for a specific product
  const getProductRating = (productId) => {
    const productReviews = allReviews.filter(r => r.productId === productId);
    if (productReviews.length === 0) return { avg: 0, count: 0 };
    
    const sum = productReviews.reduce((acc, curr) => acc + curr.rating, 0);
    return {
      avg: (sum / productReviews.length).toFixed(1),
      count: productReviews.length
    };
  };

  // Helper: Get reviews for a specific user (for Profile page)
  const getUserReviews = (userId) => {
    return allReviews.filter(r => r.userId === userId);
  };

  const value = {
    allReviews,
    loading,
    getProductRating,
    getUserReviews,
    // Filtered list for a specific product
    getReviewsForProduct: (productId) => allReviews.filter(r => r.productId === productId)
  };

  return (
    <ReviewContext.Provider value={value}>
      {children}
    </ReviewContext.Provider>
  );
}