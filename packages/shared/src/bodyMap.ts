import type { BodyRegion } from "./schemas";
import { BODY_REGION_LABELS } from "./schemas";

export type SubRegionId = string;

export type SubRegion = {
  id: SubRegionId;
  label: string;
  description: string;
  parentRegion: BodyRegion;
};

export type BodyMapZone = {
  id: string;
  label: string;
  description: string;
  /** API region when selecting the whole zone without a sub-part */
  parentRegion: BodyRegion;
  icon: "person" | "arm" | "leg" | "back";
  subRegions: SubRegion[];
};

/** Zones shown on the full-body overview; tap to drill down or pick whole area */
export const BODY_MAP_ZONES: BodyMapZone[] = [
  {
    id: "head_neck",
    label: "Head & neck",
    description: "Cervical spine, muscles, nerves",
    parentRegion: "neck",
    icon: "person",
    subRegions: [
      { id: "cervical_spine", label: "Mid neck", description: "Central neck / cervical spine", parentRegion: "neck" },
      { id: "side_neck", label: "Side of neck", description: "Sternocleidomastoid / trapezius area", parentRegion: "neck" },
      { id: "base_skull", label: "Base of skull", description: "Occipital / upper cervical", parentRegion: "neck" },
    ],
  },
  {
    id: "shoulder",
    label: "Shoulder",
    description: "Joint, rotator cuff, AC area",
    parentRegion: "shoulder",
    icon: "arm",
    subRegions: [
      { id: "anterior_shoulder", label: "Front of shoulder", description: "Anterior deltoid / biceps groove", parentRegion: "shoulder" },
      { id: "lateral_shoulder", label: "Side of shoulder", description: "Deltoid / rotator cuff", parentRegion: "shoulder" },
      { id: "posterior_shoulder", label: "Back of shoulder", description: "Posterior deltoid / scapula border", parentRegion: "shoulder" },
      { id: "ac_joint", label: "Top of shoulder (AC)", description: "Acromioclavicular area", parentRegion: "shoulder" },
    ],
  },
  {
    id: "arm",
    label: "Arm & elbow",
    description: "Upper arm through elbow",
    parentRegion: "elbow",
    icon: "arm",
    subRegions: [
      { id: "upper_arm", label: "Upper arm", description: "Biceps / triceps region", parentRegion: "elbow" },
      { id: "lateral_elbow", label: "Outside of elbow", description: "Lateral epicondyle area", parentRegion: "elbow" },
      { id: "medial_elbow", label: "Inside of elbow", description: "Medial epicondyle area", parentRegion: "elbow" },
      { id: "posterior_elbow", label: "Back of elbow", description: "Olecranon / triceps insertion", parentRegion: "elbow" },
    ],
  },
  {
    id: "hand_wrist",
    label: "Wrist & hand",
    description: "Forearm end, wrist, fingers",
    parentRegion: "wrist_hand",
    icon: "arm",
    subRegions: [
      { id: "wrist_dorsal", label: "Back of wrist", description: "Dorsal wrist / extensors", parentRegion: "wrist_hand" },
      { id: "wrist_palmar", label: "Palm side of wrist", description: "Volar wrist / carpal tunnel area", parentRegion: "wrist_hand" },
      { id: "thumb_base", label: "Thumb base", description: "Thenar / CMC region", parentRegion: "wrist_hand" },
      { id: "fingers", label: "Finger(s)", description: "Phalanges / knuckles", parentRegion: "wrist_hand" },
    ],
  },
  {
    id: "trunk",
    label: "Back & hip girdle",
    description: "Spine, SI, glutes",
    parentRegion: "lower_back",
    icon: "back",
    subRegions: [
      { id: "lumbar", label: "Lower back", description: "Lumbar spine / paraspinals", parentRegion: "lower_back" },
      { id: "si_joint", label: "SI / buttock crease", description: "Sacroiliac region", parentRegion: "lower_back" },
      { id: "glute", label: "Glute / hip back", description: "Gluteal muscles", parentRegion: "hip" },
      { id: "groin", label: "Groin", description: "Adductor / hip flexor region", parentRegion: "hip" },
    ],
  },
  {
    id: "hip",
    label: "Hip",
    description: "Joint, trochanter, flexors",
    parentRegion: "hip",
    icon: "leg",
    subRegions: [
      { id: "groin_hip", label: "Groin / front of hip", description: "Hip flexor / adductor", parentRegion: "hip" },
      { id: "lateral_hip", label: "Side of hip", description: "Greater trochanter / glute med", parentRegion: "hip" },
      { id: "posterior_hip", label: "Back of hip", description: "Glute / piriformis area", parentRegion: "hip" },
      { id: "hamstring_origin", label: "Sit bone / high hamstring", description: "Proximal hamstring", parentRegion: "hip" },
    ],
  },
  {
    id: "leg",
    label: "Thigh & leg",
    description: "Hamstring, quad, calf, shin",
    parentRegion: "knee",
    icon: "leg",
    subRegions: [
      { id: "quadriceps", label: "Front of thigh", description: "Quadriceps / anterior thigh", parentRegion: "knee" },
      { id: "hamstring", label: "Hamstring", description: "Posterior thigh", parentRegion: "knee" },
      { id: "knee_front", label: "Front of knee", description: "Patella / patellar tendon", parentRegion: "knee" },
      { id: "knee_inside", label: "Inside of knee", description: "Medial joint line / MCL area", parentRegion: "knee" },
      { id: "knee_outside", label: "Outside of knee", description: "Lateral joint line / LCL area", parentRegion: "knee" },
      { id: "knee_back", label: "Back of knee", description: "Popliteal region", parentRegion: "knee" },
      { id: "calf", label: "Calf", description: "Gastrocnemius / soleus", parentRegion: "ankle_foot" },
      { id: "shin", label: "Shin", description: "Anterior lower leg", parentRegion: "ankle_foot" },
    ],
  },
  {
    id: "ankle_foot",
    label: "Ankle & foot",
    description: "Ankle, heel, forefoot",
    parentRegion: "ankle_foot",
    icon: "leg",
    subRegions: [
      { id: "achilles", label: "Achilles / heel cord", description: "Achilles tendon", parentRegion: "ankle_foot" },
      { id: "heel", label: "Heel", description: "Calcaneus / plantar heel", parentRegion: "ankle_foot" },
      { id: "ankle_outside", label: "Outside of ankle", description: "Lateral malleolus / ligaments", parentRegion: "ankle_foot" },
      { id: "ankle_inside", label: "Inside of ankle", description: "Medial malleolus / deltoid", parentRegion: "ankle_foot" },
      { id: "foot_top", label: "Top of foot", description: "Dorsal foot / midfoot", parentRegion: "ankle_foot" },
      { id: "forefoot", label: "Ball of foot / toes", description: "Forefoot / metatarsals", parentRegion: "ankle_foot" },
    ],
  },
];

export function getZone(zoneId: string): BodyMapZone | undefined {
  return BODY_MAP_ZONES.find((z) => z.id === zoneId);
}

export function getSubRegion(zoneId: string, subId: string): SubRegion | undefined {
  return getZone(zoneId)?.subRegions.find((s) => s.id === subId);
}

export function formatSelectionLabel(
  region: BodyRegion,
  subRegion?: string | null,
  zoneId?: string | null
): string {
  if (subRegion && zoneId) {
    const sub = getSubRegion(zoneId, subRegion);
    if (sub) return sub.label;
  }
  return BODY_REGION_LABELS[region];
}
