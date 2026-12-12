"use client";

import React, { createContext, useCallback, useContext, useState } from "react";
import { EnquiryModal } from "./EnquiryModal";

export interface EnquiryContextPayload {
  /** Course, degree, or certification title if launched from a course card/page. */
  courseName?: string;
  /** University or institution name if launched from a university/course page. */
  universityName?: string;
  /** Intent label such as "course_enquiry", "brochure_request", "advisor_callback", "admission_support". */
  intent?: "course_enquiry" | "brochure_request" | "advisor_callback" | "admission_support";
  /** Origin page/component identifier recorded in lead metadata. */
  source?: string;
  /** Optional default academic background track. */
  defaultTrack?: string;
  /** Custom modal heading override. */
  heading?: string;
  /** Custom modal description override. */
  subheading?: string;
}

interface EnquiryContextValue {
  openEnquiry: (options?: EnquiryContextPayload) => void;
  closeEnquiry: () => void;
  isOpen: boolean;
}

const EnquiryContext = createContext<EnquiryContextValue>({
  openEnquiry: () => {},
  closeEnquiry: () => {},
  isOpen: false,
});

export function EnquiryProvider({ children }: { children: React.ReactNode }) {
  const [payload, setPayload] = useState<EnquiryContextPayload | null>(null);

  const openEnquiry = useCallback((options: EnquiryContextPayload = {}) => {
    setPayload(options);
  }, []);

  const closeEnquiry = useCallback(() => {
    setPayload(null);
  }, []);

  return (
    <EnquiryContext.Provider value={{ openEnquiry, closeEnquiry, isOpen: payload !== null }}>
      {children}
      <EnquiryModal
        open={payload !== null}
        onClose={closeEnquiry}
        initialCourse={payload?.courseName}
        initialUniversity={payload?.universityName}
        defaultTrack={payload?.defaultTrack}
        intent={payload?.intent}
        source={payload?.source}
        heading={payload?.heading}
        subheading={payload?.subheading}
      />
    </EnquiryContext.Provider>
  );
}

export function useEnquiry() {
  return useContext(EnquiryContext);
}
