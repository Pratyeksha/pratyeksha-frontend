import React from 'react';
import StatusPage from '../../shared/ui/StatusPage.jsx';

/** QR failed verification (invalid) or could not be verified because the network is down (offline). Uses the shared status page. */
export default function InvalidQrScreen({ language = 'en', variant = 'invalid', restaurantName = '', onRetry }) {
  const offline = variant === 'offline';
  return (
    <StatusPage
      variant={offline ? 'offline' : 'invalid'}
      lang={language}
      restaurantName={restaurantName}
      title={offline ? (language === 'mr' ? 'तुमचे टेबल पडताळता आले नाही' : 'We couldn’t verify your table') : undefined}
      message={offline ? (language === 'mr' ? 'कृपया इंटरनेट कनेक्शन तपासून पुन्हा प्रयत्न करा. QR कोड पुष्टी होताच मेनू उघडेल.' : 'Please check your internet connection and try again. Your menu opens as soon as the QR code is confirmed.') : undefined}
      onRetry={offline ? (onRetry || (() => window.location.reload())) : undefined}
      home={false}
    />
  );
}
