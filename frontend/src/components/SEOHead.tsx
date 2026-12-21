import { useEffect } from 'react';

/**
 * SEOHead – injects JSON-LD structured data into <head>.
 *
 * Schemas:
 *  - EducationalOrganization  (local SEO for Oxford School Chityala)
 *  - WebSite                  (sitelinks searchbox signal)
 */
export default function SEOHead() {
  useEffect(() => {
    const schemas = [
      // 1. EducationalOrganization
      {
        '@context': 'https://schema.org',
        '@type': 'EducationalOrganization',
        name: 'Oxford School Chityala',
        alternateName: 'Oxford School',
        url: 'https://demo.srimanth.me',
        logo: 'https://demo.srimanth.me/pwa-512x512.png',
        image: 'https://demo.srimanth.me/pwa-512x512.png',
        description:
          'Oxford School Chityala is a premier educational institution in Chityala, Telangana, offering quality primary and secondary education.',
        address: {
          '@type': 'PostalAddress',
          streetAddress: 'Chityala',
          addressLocality: 'Chityala',
          addressRegion: 'Telangana',
          postalCode: '508126',
          addressCountry: 'IN',
        },
        geo: {
          '@type': 'GeoCoordinates',
          latitude: '16.7',
          longitude: '79.1',
        },
        areaServed: {
          '@type': 'AdministrativeArea',
          name: 'Chityala, Telangana, India',
        },
        sameAs: ['https://demo.srimanth.me'],
      },
      // 2. WebSite (enables Google Sitelinks Search Box)
      {
        '@context': 'https://schema.org',
        '@type': 'WebSite',
        name: 'Oxford School Chityala',
        url: 'https://demo.srimanth.me',
        description:
          'Official fee and salary management portal for Oxford School Chityala.',
        inLanguage: 'en-IN',
        publisher: {
          '@type': 'EducationalOrganization',
          name: 'Oxford School Chityala',
        },
      },
    ];

    // Remove any previously injected schema tags
    document.querySelectorAll('script[data-seo="oxford-school"]').forEach((el) =>
      el.remove()
    );

    schemas.forEach((schema) => {
      const script = document.createElement('script');
      script.type = 'application/ld+json';
      script.setAttribute('data-seo', 'oxford-school');
      script.textContent = JSON.stringify(schema);
      document.head.appendChild(script);
    });

    return () => {
      document.querySelectorAll('script[data-seo="oxford-school"]').forEach((el) =>
        el.remove()
      );
    };
  }, []);

  return null;
}
