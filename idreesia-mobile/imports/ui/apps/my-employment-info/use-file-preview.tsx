import React, { useState } from 'react';
import { ImageViewer, Popup } from 'antd-mobile';
import { CloseOutline } from 'antd-mobile-icons';

import { showError } from '../../layout';

interface Preview {
  url: string;
  name: string;
  isImage: boolean;
}

export interface PreviewFile {
  name?: string | null;
  fileName?: string | null;
  mimeType?: string | null;
}

/**
 * Opens an HR file in the app: images in an ImageViewer, anything else in a
 * full-screen preview. `openFile` gets a short-lived link first; render
 * `preview` once, anywhere in the screen.
 */
export const useFilePreview = () => {
  const [preview, setPreview] = useState<Preview | null>(null);

  const openFile = async (file: PreviewFile, getUrl: () => Promise<string | null | undefined>) => {
    try {
      const url = await getUrl();
      if (!url) throw new Error('Could not open the file.');
      setPreview({
        url,
        name: file.name ?? file.fileName ?? 'File',
        isImage: (file.mimeType ?? '').startsWith('image/'),
      });
    } catch (openError) {
      showError(openError, 'Could not open the file.');
    }
  };

  const element = (
    <>
      {preview?.isImage && <ImageViewer image={preview.url} visible onClose={() => setPreview(null)} />}
      {/* No in-app browser plugin, so other files open in a full-screen preview,
          as in Discussions (PDFs and text show; other formats may not). */}
      <Popup
        bodyClassName="discussion-file-preview"
        destroyOnClose
        position="bottom"
        visible={!!preview && !preview.isImage}
        onClose={() => setPreview(null)}
      >
        <div className="discussion-file-preview-header">
          <span className="discussion-file-preview-title">{preview?.name}</span>
          <CloseOutline aria-label="Close" className="discussion-file-preview-close" onClick={() => setPreview(null)} />
        </div>
        {preview && !preview.isImage && (
          <iframe className="discussion-file-preview-frame" src={preview.url} title={preview.name} />
        )}
      </Popup>
    </>
  );

  return { openFile, preview: element };
};
