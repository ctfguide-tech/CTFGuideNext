import { MarkdownViewer } from '@/components/MarkdownViewer';
import { extractSafeYoutubeId } from '@/utils/formatters';

export default function WriteupPreviewPane({ contentPreview, hasVideo, videoUrl, title }) {
  const safeVideoId = hasVideo ? extractSafeYoutubeId(videoUrl) : '';

  return (
    <div className="border-l border-neutral-800">
      <div className="text-white py-4 px-4">
        {hasVideo && safeVideoId && (
          <div className="text-white bg-neutral-900/50 border border-neutral-800/50 rounded-lg p-4 mt-2">
            <iframe
              width="100%"
              height="315"
              title={title ? `${title} video preview` : 'Writeup YouTube video preview'}
              src={`https://www.youtube.com/embed/${safeVideoId}`}
              frameBorder="0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          </div>
        )}

        <MarkdownViewer content={contentPreview} />
      </div>
    </div>
  );
}
