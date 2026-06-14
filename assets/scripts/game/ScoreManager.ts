import { _decorator, Component } from "cc";
import { EventBus, GameEvent } from "../core/EventBus";
import { GameConfig } from "../core/GameConfig";
import { FoundViolation, ViolationType } from "../core/Types";

const { ccclass, property } = _decorator;

@ccclass("ScoreManager")
export class ScoreManager extends Component {
    private static _instance: ScoreManager | null = null;

    private _score: number = 0;
    private _combo: number = 0;
    private _maxCombo: number = 0;
    private _foundViolations: FoundViolation[] = [];
    private _lastCorrectTime: number = 0;
    private _comboTimeoutId: number | null = null;

    onLoad() {
        if (ScoreManager._instance) {
            this.destroy();
            return;
        }
        ScoreManager._instance = this;
    }

    onDestroy() {
        if (ScoreManager._instance === this) {
            ScoreManager._instance = null;
        }
        if (this._comboTimeoutId !== null) {
            clearTimeout(this._comboTimeoutId);
        }
    }

    static getInstance(): ScoreManager | null {
        return ScoreManager._instance;
    }

    get score(): number {
        return this._score;
    }

    get combo(): number {
        return this._combo;
    }

    get maxCombo(): number {
        return this._maxCombo;
    }

    get foundViolations(): FoundViolation[] {
        return [...this._foundViolations];
    }

    reset(): void {
        this._score = 0;
        this._combo = 0;
        this._maxCombo = 0;
        this._foundViolations = [];
        this._lastCorrectTime = 0;
        if (this._comboTimeoutId !== null) {
            clearTimeout(this._comboTimeoutId);
            this._comboTimeoutId = null;
        }
        EventBus.getInstance().emit(GameEvent.SCORE_CHANGED, this._score);
        EventBus.getInstance().emit(GameEvent.COMBO_CHANGED, this._combo);
    }

    addScoreForHotspot(): number {
        let points = GameConfig.SCORE_CORRECT_HOTSPOT;
        points += this.getComboBonus();
        this._score += points;
        this.incrementCombo();
        EventBus.getInstance().emit(GameEvent.SCORE_CHANGED, this._score);
        return points;
    }

    addScoreForCorrectType(): number {
        const points = GameConfig.SCORE_CORRECT_TYPE;
        this._score += points;
        EventBus.getInstance().emit(GameEvent.SCORE_CHANGED, this._score);
        return points;
    }

    recordViolation(
        hotspotId: string,
        type: ViolationType,
        description: string,
        selectedCorrectly: boolean
    ): void {
        const violation: FoundViolation = {
            hotspotId,
            type,
            description,
            foundAt: Date.now(),
            selectedCorrectly
        };
        this._foundViolations.push(violation);
        EventBus.getInstance().emit(GameEvent.HOTSPOT_FOUND, violation);
    }

    getComboBonus(): number {
        if (this._combo > 1) {
            return (this._combo - 1) * GameConfig.SCORE_COMBO_BONUS;
        }
        return 0;
    }

    incrementCombo(): void {
        this._combo++;
        if (this._combo > this._maxCombo) {
            this._maxCombo = this._combo;
        }
        this._lastCorrectTime = Date.now();
        this.resetComboTimer();
        EventBus.getInstance().emit(GameEvent.COMBO_CHANGED, this._combo);
    }

    resetCombo(): void {
        this._combo = 0;
        if (this._comboTimeoutId !== null) {
            clearTimeout(this._comboTimeoutId);
            this._comboTimeoutId = null;
        }
        EventBus.getInstance().emit(GameEvent.COMBO_CHANGED, this._combo);
    }

    private resetComboTimer(): void {
        if (this._comboTimeoutId !== null) {
            clearTimeout(this._comboTimeoutId);
        }
        this._comboTimeoutId = setTimeout(() => {
            this.resetCombo();
        }, GameConfig.COMBO_RESET_DELAY) as unknown as number;
    }

    getFoundCount(): number {
        return this._foundViolations.length;
    }

    isHotspotFound(hotspotId: string): boolean {
        return this._foundViolations.some(v => v.hotspotId === hotspotId);
    }
}
