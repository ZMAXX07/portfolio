export type CarrierLocationId =
  | 'bridge'
  | 'quarters'
  | 'missions'
  | 'armory'
  | 'record'
  | 'comms';

export interface CarrierLocation {
  id: CarrierLocationId;
  code: string;
  label: string;
  shortLabel: string;
  subtitle: string;
  summary: string;
  targetSection: string;
  /** World-space beacon point for proximity detection inside Explore Mode */
  position: [number, number, number];
  /** Cinematic camera preset when focusing this location from the Bridge HUD */
  camPos: [number, number, number];
  camLook: [number, number, number];
  accent: string;
}

export const CARRIER_LOCATIONS: CarrierLocation[] = [
  {
    id: 'bridge',
    code: 'LOC-00',
    label: 'COMMAND BRIDGE',
    shortLabel: 'BRIDGE',
    subtitle: 'MAIN HEADQUARTERS',
    summary: 'Panoramic observation deck, orbital vista & primary carrier navigation hub.',
    targetSection: '#top',
    position: [0, 0, -1.6],
    camPos: [-0.8, 2.55, 6.8],
    camLook: [0.35, 1.9, -9.0],
    accent: '#F08C2E',
  },
  {
    id: 'quarters',
    code: 'LOC-01',
    label: 'PLAYER QUARTERS',
    shortLabel: 'PROFILE',
    subtitle: 'PLAYER PROFILE',
    summary: 'Aslam Hussain — background, portrait, B.Tech CSE (AI & ML) & gaming focus.',
    targetSection: '#about',
    position: [-2.6, 0, -6.2],
    camPos: [-1.8, 2.15, 0.8],
    camLook: [-3.4, 1.6, -12.0],
    accent: '#EEF2F6',
  },
  {
    id: 'missions',
    code: 'LOC-02',
    label: 'MISSION OPERATIONS',
    shortLabel: 'MISSIONS',
    subtitle: 'MISSION DATABASE',
    summary: 'All seven projects represented as mission dossiers with bespoke schematics.',
    targetSection: '#work',
    position: [-4.7, 0, -3.6],
    camPos: [-2.2, 2.35, 1.4],
    camLook: [-5.1, 1.25, -4.0],
    accent: '#F08C2E',
  },
  {
    id: 'armory',
    code: 'LOC-03',
    label: 'TECHNOLOGY ARMORY',
    shortLabel: 'ARMORY',
    subtitle: 'SYSTEM CAPABILITIES',
    summary: 'Programming languages, frontend, backend, AI/ML, databases & developer tools.',
    targetSection: '#capabilities',
    position: [4.7, 0, -3.6],
    camPos: [1.8, 2.4, 1.6],
    camLook: [4.8, 2.0, -3.9],
    accent: '#6AB8E0',
  },
  {
    id: 'record',
    code: 'LOC-04',
    label: 'SERVICE RECORD',
    shortLabel: 'RECORD',
    subtitle: 'PLAYER HISTORY',
    summary: 'Education timeline, Google Cloud GenAI Virtual Internship & verified standing.',
    targetSection: '#experience',
    position: [3.2, 0, -6.6],
    camPos: [1.2, 2.0, -0.5],
    camLook: [3.8, 1.4, -7.2],
    accent: '#A8B6C6',
  },
  {
    id: 'comms',
    code: 'LOC-05',
    label: 'COMMUNICATION DECK',
    shortLabel: 'COMMS',
    subtitle: 'COMMUNICATION HUB',
    summary: 'Direct email relay, GitHub (ZMAXX07), LinkedIn & resume access status.',
    targetSection: '#contact',
    position: [0, 0, 5.2],
    camPos: [0, 2.2, 1.2],
    camLook: [0, 1.6, 8.8],
    accent: '#F08C2E',
  },
];

export const DECK_NAV_LOCATIONS = CARRIER_LOCATIONS.filter((l) => l.id !== 'bridge');
