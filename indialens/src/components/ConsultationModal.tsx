"use client";

import { EnquiryModal } from "./EnquiryModal";

export function ConsultationModal({
  open,
  onClose,
  defaultTrack,
}: {
  open: boolean;
  onClose: () => void;
  defaultTrack?: string;
}) {
  return (
    <EnquiryModal
      open={open}
      onClose={onClose}
      defaultTrack={defaultTrack}
      intent="advisor_callback"
      source="guidance_modal"
      heading="Talk to an Education Advisor"
      subheading="Get unbiased help shortlisting courses, comparing total fees and EMI options, or checking admission eligibility."
    />
  );
}
