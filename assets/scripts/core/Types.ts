export enum ViolationType {
    CROSS_CONTAMINATION = "cross_contamination",
    TEMPERATURE = "temperature",
    CLEANING = "cleaning",
    PEST = "pest"
}

export interface ViolationTypeConfig {
    name: string;
    icon: string;
    color: string;
    penalty: number;
}

export interface HotspotConfig {
    id: string;
    type: "rect" | "rotated_rect" | "polygon";
    center: [number, number];
    size: [number, number];
    rotation: number;
    points?: [number, number][];
    violationType: ViolationType;
    description: string;
    orderRequired?: boolean;
}

export interface DistractorConfig {
    id: string;
    position: [number, number];
    type: "animation" | "visual";
    animationName?: string;
    description?: string;
}

export interface LevelConfig {
    id: number;
    name: string;
    description: string;
    timeLimit: number;
    backgroundImage: string;
    hotspots: HotspotConfig[];
    distractors: DistractorConfig[];
}

export interface LevelsData {
    gameName: string;
    version: string;
    levels: LevelConfig[];
    violationTypes: Record<ViolationType, ViolationTypeConfig>;
    rectificationTemplate: {
        title: string;
        items: string[];
    };
}

export interface FoundViolation {
    hotspotId: string;
    type: ViolationType;
    description: string;
    foundAt: number;
    selectedCorrectly: boolean;
}

export interface GameState {
    currentLevel: number;
    score: number;
    timeRemaining: number;
    combo: number;
    foundViolations: FoundViolation[];
    isPaused: boolean;
    isComplete: boolean;
}
