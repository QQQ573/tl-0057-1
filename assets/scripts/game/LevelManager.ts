import { _decorator, Component } from "cc";
import { EventBus, GameEvent } from "../core/EventBus";
import { HotspotConfig, LevelConfig, LevelsData } from "../core/Types";
import levelsData from "../data/levels.json";

const { ccclass, property } = _decorator;

@ccclass("LevelManager")
export class LevelManager extends Component {
    private static _instance: LevelManager | null = null;

    private _levelsData: LevelsData | null = null;
    private _currentLevelIndex: number = 0;
    private _currentLevel: LevelConfig | null = null;
    private _foundHotspotIds: Set<string> = new Set();
    private _sequentialOrderIndex: number = 0;
    private _isLevelComplete: boolean = false;

    onLoad() {
        if (LevelManager._instance) {
            this.destroy();
            return;
        }
        LevelManager._instance = this;
        this.loadLevelsData();
    }

    onDestroy() {
        if (LevelManager._instance === this) {
            LevelManager._instance = null;
        }
    }

    static getInstance(): LevelManager | null {
        return LevelManager._instance;
    }

    private loadLevelsData(): void {
        this._levelsData = levelsData as LevelsData;
    }

    get levelsData(): LevelsData | null {
        return this._levelsData;
    }

    get currentLevel(): LevelConfig | null {
        return this._currentLevel;
    }

    get currentLevelIndex(): number {
        return this._currentLevelIndex;
    }

    get totalLevels(): number {
        return this._levelsData?.levels.length || 0;
    }

    loadLevel(levelIndex: number): boolean {
        if (!this._levelsData || levelIndex < 0 || levelIndex >= this._levelsData.levels.length) {
            console.error(`Invalid level index: ${levelIndex}`);
            return false;
        }

        this._currentLevelIndex = levelIndex;
        this._currentLevel = this._levelsData.levels[levelIndex];
        this._foundHotspotIds.clear();
        this._sequentialOrderIndex = 0;
        this._isLevelComplete = false;

        EventBus.getInstance().emit(GameEvent.LEVEL_START, this._currentLevel);
        return true;
    }

    getHotspots(): HotspotConfig[] {
        return this._currentLevel?.hotspots || [];
    }

    getSequentialHotspots(): HotspotConfig[] {
        return this.getHotspots().filter(h => h.orderRequired);
    }

    checkHotspotFound(hotspotId: string): boolean {
        return this._foundHotspotIds.has(hotspotId);
    }

    markHotspotAsFound(hotspotId: string): void {
        this._foundHotspotIds.add(hotspotId);
    }

    checkSequentialOrder(hotspotId: string): boolean {
        const sequentialHotspots = this.getSequentialHotspots();
        if (sequentialHotspots.length === 0) {
            return true;
        }

        if (this._sequentialOrderIndex >= sequentialHotspots.length) {
            return true;
        }

        const expectedHotspot = sequentialHotspots[this._sequentialOrderIndex];
        if (expectedHotspot.id === hotspotId) {
            this._sequentialOrderIndex++;
            return true;
        }

        return false;
    }

    checkLevelComplete(): boolean {
        if (!this._currentLevel || this._isLevelComplete) {
            return this._isLevelComplete;
        }

        const totalHotspots = this._currentLevel.hotspots.length;
        if (this._foundHotspotIds.size >= totalHotspots) {
            this._isLevelComplete = true;
            EventBus.getInstance().emit(GameEvent.LEVEL_COMPLETE, {
                level: this._currentLevel,
                foundCount: this._foundHotspotIds.size,
                totalCount: totalHotspots
            });
            return true;
        }

        return false;
    }

    getRemainingHotspots(): HotspotConfig[] {
        if (!this._currentLevel) return [];
        return this._currentLevel.hotspots.filter(
            h => !this._foundHotspotIds.has(h.id)
        );
    }

    getFoundHotspotIds(): string[] {
        return Array.from(this._foundHotspotIds);
    }

    getProgress(): { found: number; total: number } {
        if (!this._currentLevel) return { found: 0, total: 0 };
        return {
            found: this._foundHotspotIds.size,
            total: this._currentLevel.hotspots.length
        };
    }

    hasNextLevel(): boolean {
        return this._levelsData !== null &&
            this._currentLevelIndex < this._levelsData.levels.length - 1;
    }

    getNextLevelIndex(): number {
        if (this.hasNextLevel()) {
            return this._currentLevelIndex + 1;
        }
        return this._currentLevelIndex;
    }

    getViolationTypeName(type: string): string {
        if (!this._levelsData) return type;
        const violationTypes = this._levelsData.violationTypes as any;
        return violationTypes[type]?.name || type;
    }

    getRectificationTemplate(): { title: string; items: string[] } | null {
        return this._levelsData?.rectificationTemplate || null;
    }
}
