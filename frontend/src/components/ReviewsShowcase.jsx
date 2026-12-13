import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Star, Quote } from 'lucide-react';

export default function ReviewsShowcase() {
  const [reviews, setReviews] = useState([]);

  useEffect(() => {
    axios
      .get('http://localhost:5000/api/reviews/approved')
      .then((res) => setReviews(res.data))
      .catch((err) => console.error('Error loading reviews:', err));
  }, []);

  if (reviews.length === 0) return null;

  return (
    <section id="reviews" className="py-16 px-4 sm:px-8 lg:px-16 bg-white border-t border-stone-100">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-12">
          <p className="text-xs uppercase tracking-[0.25em] text-amber-700 font-semibold mb-2">
            Client Endorsements
          </p>
          <h2 className="font-serif text-2xl sm:text-3xl lg:text-4xl text-stone-900">
            Trusted by Visionary Brands
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {reviews.map((review) => (
            <div
              key={review.id}
              className="p-6 bg-stone-50 border border-stone-200/80 rounded-xl flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className="flex gap-1 text-amber-500">
                    {[...Array(review.rating)].map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-current" />
                    ))}
                  </div>
                  <Quote className="w-5 h-5 text-stone-300" />
                </div>
                <p className="text-sm sm:text-base text-stone-700 leading-relaxed mb-6">
                  "{review.comment}"
                </p>
              </div>
              <div className="border-t border-stone-200 pt-4">
                <p className="font-medium text-stone-900 text-sm">{review.clientName}</p>
                {review.companyName && (
                  <p className="text-xs text-stone-500">{review.companyName}</p>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}