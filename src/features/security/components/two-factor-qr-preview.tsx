'use client';

import { useEffect, useState } from 'react';
import QRCode from 'qrcode';

export function TwoFactorQrPreview({ uri, alt }: { uri: string; alt: string }) {
  const [dataUrl, setDataUrl] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    void QRCode.toDataURL(uri, {
      width: 200,
      margin: 1,
    }).then((url) => {
      if (!cancelled) setDataUrl(url);
    });

    return () => {
      cancelled = true;
    };
  }, [uri]);

  if (!dataUrl) {
    return (
      <div className="border-border bg-muted/40 mx-auto size-48 animate-pulse rounded-xl border" />
    );
  }

  return (
    <div className="flex justify-center">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={dataUrl}
        alt={alt}
        className="border-border size-48 rounded-xl border bg-white p-2"
      />
    </div>
  );
}
