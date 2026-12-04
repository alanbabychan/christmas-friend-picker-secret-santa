'use client';

import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import Script from 'next/script';

export function trackAnalyticsEvent(eventName, parameters = {}) {
  if (typeof window === 'undefined' || typeof window.gtag !== 'function') return;
  window.gtag('event', eventName, parameters);
}

export default function Analytics({ gaMeasurementId, clarityProjectId }) {
  const pathname = usePathname();
  const [isGoogleTagReady, setIsGoogleTagReady] = useState(false);
  const lastTrackedPath = useRef('');
  const isPrivateParticipantPage = pathname === '/guest/pick';

  useEffect(() => {
    if (!gaMeasurementId || !isGoogleTagReady) return undefined;

    const handleInteraction = (event) => {
      const target = event.target;
      if (!(target instanceof Element)) return;

      const isSubmit = event.type === 'submit';
      const control = isSubmit
        ? target
        : target.closest('a[href], button, input, select, textarea, summary, [role="button"], [role="link"]');
      if (!control) return;
      if (event.type === 'change' && control.matches('input[type="password"]')) return;

      const elementLabel = control.dataset.analyticsLabel || control.id || control.tagName.toLowerCase();
      const eventSuffix = elementLabel
        .toLowerCase()
        .replace(/[^a-z0-9_]/g, '_')
        .replace(/_+/g, '_')
        .replace(/^_|_$/g, '')
        .slice(0, 30) || control.tagName.toLowerCase();

      trackAnalyticsEvent(`ui_${event.type}_${eventSuffix}`, {
        interaction_type: event.type,
        element_type: control.tagName.toLowerCase(),
        element_label: control.dataset.analyticsLabel || control.id || undefined,
        page_path: window.location.pathname,
      });
    };

    document.addEventListener('click', handleInteraction, true);
    document.addEventListener('change', handleInteraction, true);
    document.addEventListener('submit', handleInteraction, true);

    return () => {
      document.removeEventListener('click', handleInteraction, true);
      document.removeEventListener('change', handleInteraction, true);
      document.removeEventListener('submit', handleInteraction, true);
    };
  }, [gaMeasurementId, isGoogleTagReady]);

  useEffect(() => {
    if (!gaMeasurementId || !isGoogleTagReady || lastTrackedPath.current === pathname) return;

    lastTrackedPath.current = pathname;
    window.gtag('event', 'page_view', {
      page_path: pathname,
      page_location: `${window.location.origin}${pathname}`,
      page_title: document.title,
    });
  }, [gaMeasurementId, isGoogleTagReady, pathname]);

  return (
    <>
      {gaMeasurementId && (
        <>
          <Script
            src={`https://www.googletagmanager.com/gtag/js?id=${gaMeasurementId}`}
            strategy="afterInteractive"
          />
          <Script
            id="google-analytics"
            strategy="afterInteractive"
            onReady={() => setIsGoogleTagReady(true)}
          >
            {`
              window.dataLayer = window.dataLayer || [];
              window.gtag = function(){window.dataLayer.push(arguments);};
              window.gtag('js', new Date());
              window.gtag('config', '${gaMeasurementId}', { send_page_view: false });
            `}
          </Script>
        </>
      )}
      {clarityProjectId && !isPrivateParticipantPage && (
        <Script id="microsoft-clarity" strategy="afterInteractive">
          {`
            (function(c,l,a,r,i,t,y){
              c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
              t=l.createElement(r);t.async=1;t.src='https://www.clarity.ms/tag/'+i;
              y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
            })(window,document,'clarity','script','${clarityProjectId}');
          `}
        </Script>
      )}
    </>
  );
}
