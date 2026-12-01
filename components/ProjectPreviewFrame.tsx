import React from 'react';
import Image from 'next/image';

interface ProjectPreviewFrameProps {
  projectId: string;
}

const PREVIEW_IMAGES: Record<
  string,
  {
    src: string;
    alt: string;
    testId: string;
  }
> = {
  tabflow: {
    src: '/assets/aistudio/Gemini_Generated_Image_xgvkpxgvkpxgvkpx_b98a5ff8.jpeg',
    alt: 'TabFlow (SaveTab) Kanban tab organizer interface preview',
    testId: 'preview-tabflow',
  },
  xiangqi: {
    src: '/assets/aistudio/Gemini_Generated_Image_q9j23aq9j23aq9j2_6e7ce506.jpeg',
    alt: 'Cờ Tướng - Xiangqi Master board and match interface preview',
    testId: 'preview-xiangqi',
  },
};

export default function ProjectPreviewFrame({
  projectId,
}: ProjectPreviewFrameProps) {
  const preview = PREVIEW_IMAGES[projectId] ?? PREVIEW_IMAGES.tabflow;

  return (
    <div
      data-testid={preview.testId}
      className="w-full min-w-0 overflow-hidden border border-[#E5E5E0] bg-[#F5F5F1]"
    >
      <Image
        src={preview.src}
        alt={preview.alt}
        width={1408}
        height={792}
        referrerPolicy="no-referrer"
        className="w-full h-auto block transition-transform duration-700 ease-out group-hover:scale-[1.03]"
      />
    </div>
  );
}
