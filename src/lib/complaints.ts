export const complaintLabels = {
  late: "Late delivery",
  damaged: "Damaged item",
  missing: "Missing item",
  rider_behaviour: "Rider behaviour",
  other: "Other problem",
} as const;

export type ComplaintType = keyof typeof complaintLabels;
export const maxComplaintPhotoBytes = 750 * 1024;
