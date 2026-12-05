"use client";

import { MediaBrowser } from "./media-browser";
import { MediaUpload } from "./media-upload";

const MediaLibrary = () => (
  <div className="space-y-8">
    <div>
      <p className="text-xs uppercase tracking-widest text-muted">Library</p>
      <h1 className="mt-3 text-3xl font-medium">Media</h1>
      <p className="mt-3 text-muted">Kelola gambar untuk konten website Anda.</p>
    </div>
    <MediaUpload />
    <MediaBrowser mode="manage" />
  </div>
);

export { MediaLibrary };
