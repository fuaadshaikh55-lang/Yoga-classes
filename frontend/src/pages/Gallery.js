import React from 'react';
import Navigation from '../components/Navigation';
import Footer from '../components/Footer';

const Gallery = () => {
  const images = [
    { url: 'https://images.unsplash.com/photo-1618069174551-90141d7d4e7f?crop=entropy&cs=srgb&fm=jpg&q=85', alt: 'Yoga studio interior' },
    { url: 'https://images.unsplash.com/photo-1758274525911-402f99afec14?crop=entropy&cs=srgb&fm=jpg&q=85', alt: 'Group class outdoors' },
    { url: 'https://images.unsplash.com/photo-1758274535860-93a116aa7897?crop=entropy&cs=srgb&fm=jpg&q=85', alt: 'Instructor teaching' },
    { url: 'https://images.unsplash.com/photo-1563286139-282b2926b0ef?crop=entropy&cs=srgb&fm=jpg&q=85', alt: 'Woman doing yoga' },
    { url: 'https://images.unsplash.com/photo-1654613412232-10aaf36df8a6?crop=entropy&cs=srgb&fm=jpg&q=85', alt: 'Studio space' },
    { url: 'https://images.unsplash.com/photo-1566481115653-1bfede494ceb?crop=entropy&cs=srgb&fm=jpg&q=85', alt: 'Instructor portrait' },
    { url: 'https://images.unsplash.com/photo-1611374055415-d62745ed918f?crop=entropy&cs=srgb&fm=jpg&q=85', alt: 'Instructor portrait 2' },
    { url: 'https://images.unsplash.com/photo-1588286840104-8957b019727f?crop=entropy&cs=srgb&fm=jpg&q=85', alt: 'Meditation session' }
  ];

  return (
    <div className="min-h-screen bg-background" data-testid="gallery-page">
      <Navigation />
      
      <section className="pt-32 pb-24">
        <div className="max-w-7xl mx-auto px-6 md:px-12">
          <div className="text-center mb-16">
            <h1 className="text-5xl md:text-6xl font-heading text-foreground mb-4" data-testid="gallery-title">Gallery</h1>
            <p className="text-lg text-foreground-muted max-w-2xl mx-auto">
              Take a glimpse into our peaceful studio space and vibrant yoga community.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4" data-testid="gallery-grid">
            {images.map((image, index) => (
              <div
                key={index}
                className="relative aspect-square overflow-hidden rounded-2xl shadow-soft hover:shadow-hover transition-smooth group"
                data-testid={`gallery-image-${index}`}
              >
                <img
                  src={image.url}
                  alt={image.alt}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-foreground/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Gallery;