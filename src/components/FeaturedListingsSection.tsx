import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Bed, Bath, Maximize2, MapPin, SlidersHorizontal, Eye } from 'lucide-react';
import { PropertyListing } from '../types';
import { FEATURED_LISTINGS } from '../data/realtyData';import { createRoot } from "react-dom/client"
import { BuyingBuddyWidget } from '@buyingbuddy/react';

interface FeaturedListingsSectionProps {
  onSelectListing: (listing: PropertyListing) => void;
}

export const FeaturedListingsSection: React.FC<FeaturedListingsSectionProps> = ({
  onSelectListing
}) => {
  const [currentPage, setCurrentPage] = useState(1);
  const totalPages = 125; // Matches the 1 / 125 seen in Screenshot 4

  return (
    <section id="featured-listings" className="py-16 sm:py-24 bg-white border-b border-neutral-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-8">
        {/* Section Header matching Screenshot 2 & 4 */}
        <div className="text-center mb-10">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-neutral-900 tracking-tight font-display">
            View Listings
          </h2>
          <div className="w-16 h-0.5 bg-neutral-300 mx-auto mt-3" />

          <BuyingBuddyWidget type="ListingShowcase" filter="layout:immersive+listing_status:active,coming-soon+login-panel:false+header-menu:false+limit:6+order:agent_first+order_id:CV35153" />

        </div>

      </div>
    </section>
  );
};
