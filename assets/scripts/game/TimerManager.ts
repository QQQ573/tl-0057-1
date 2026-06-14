import { _decorator, Component, Label } from "cc";
import { EventBus, GameEvent } from "../core/EventBus";
import { GameConfig } from "../core/GameConfig";

const { ccclass, property } = _decorator;

@ccclass("TimerManager")
export class TimerManager extends Component {
    private static _instance: TimerManager | null = null;

    @property(Label)
    timerLabel: Label | null = null;

    private _timeRemaining: number = 0;
    private _initialTime: number = 0;
    private _isRunning: boolean = false;
    private _isPaused: boolean = false;
    private _onTimeUpCallback: (() => void) | null = null;

    onLoad() {
        if (TimerManager._instance) {
            this.destroy();
            return;
        }
        TimerManager._instance = this;
    }

    onDestroy() {
        if (TimerManager._instance === this) {
            TimerManager._instance = null;
        }
        this.stop();
    }

    static getInstance(): TimerManager | null {
        return TimerManager._instance;
    }

    get timeRemaining(): number {
        return this._timeRemaining;
    }

    get initialTime(): number {
        return this._initialTime;
    }

    get isRunning(): boolean {
        return this._isRunning;
    }

    get isPaused(): boolean {
        return this._isPaused;
    }

    get isWarning(): boolean {
        return this._timeRemaining <= GameConfig.WARNING_TIME_THRESHOLD && this._timeRemaining > 0;
    }

    setTimer(duration: number, onTimeUp?: () => void): void {
        this._initialTime = duration;
        this._timeRemaining = duration;
        this._onTimeUpCallback = onTimeUp || null;
        this.updateDisplay();
    }

    start(): void {
        if (this._isRunning) return;
        this._isRunning = true;
        this._isPaused = false;
        this.schedule(this.updateTimer, 1);
    }

    pause(): void {
        if (!this._isRunning || this._isPaused) return;
        this._isPaused = true;
        this.pauseAllActions();
        EventBus.getInstance().emit(GameEvent.GAME_PAUSED);
    }

    resume(): void {
        if (!this._isRunning || !this._isPaused) return;
        this._isPaused = false;
        this.resumeAllActions();
        EventBus.getInstance().emit(GameEvent.GAME_RESUMED);
    }

    stop(): void {
        this._isRunning = false;
        this._isPaused = false;
        this._onTimeUpCallback = null;
        this.unscheduleAllCallbacks();
    }

    reset(): void {
        this.stop();
        this._timeRemaining = this._initialTime;
        this.updateDisplay();
    }

    deductTime(seconds: number): number {
        const deducted = Math.min(seconds, this._timeRemaining);
        this._timeRemaining -= deducted;
        EventBus.getInstance().emit(GameEvent.TIME_CHANGED, this._timeRemaining);
        this.updateDisplay();
        return deducted;
    }

    addTime(seconds: number): void {
        this._timeRemaining += seconds;
        EventBus.getInstance().emit(GameEvent.TIME_CHANGED, this._timeRemaining);
        this.updateDisplay();
    }

    private updateTimer(): void {
        if (this._isPaused) return;

        this._timeRemaining--;
        EventBus.getInstance().emit(GameEvent.TIME_CHANGED, this._timeRemaining);
        this.updateDisplay();

        if (this._timeRemaining <= 0) {
            this._timeRemaining = 0;
            this.stop();
            if (this._onTimeUpCallback) {
                this._onTimeUpCallback();
            }
            EventBus.getInstance().emit(GameEvent.LEVEL_FAILED);
        }
    }

    private updateDisplay(): void {
        if (this.timerLabel) {
            const minutes = Math.floor(this._timeRemaining / 60);
            const seconds = this._timeRemaining % 60;
            this.timerLabel.string = `${minutes}:${seconds.toString().padStart(2, '0')}`;

            if (this.isWarning) {
                this.timerLabel.color = GameConfig.COLORS.ERROR;
            } else {
                this.timerLabel.color = GameConfig.COLORS.TEXT;
            }
        }
    }

    formatTime(seconds: number): string {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    }
}
