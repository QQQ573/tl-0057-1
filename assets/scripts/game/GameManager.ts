import { _decorator, Component, director, Scene } from "cc";
import { EventBus, GameEvent } from "../core/EventBus";
import { GameConfig } from "../core/GameConfig";
import { ViolationType } from "../core/Types";
import { LevelManager } from "./LevelManager";
import { ScoreManager } from "./ScoreManager";
import { TimerManager } from "./TimerManager";
import { HotspotSystem } from "./HotspotSystem";
import { UIManager } from "../ui/UIManager";

const { ccclass, property } = _decorator;

@ccclass("GameManager")
export class GameManager extends Component {
    private static _instance: GameManager | null = null;

    @property(String)
    gameSceneName: string = "GameScene";

    @property(String)
    resultSceneName: String = "ResultScene";

    private _isPlaying: boolean = false;
    private _selectedViolationType: ViolationType | null = null;

    onLoad() {
        if (GameManager._instance) {
            this.destroy();
            return;
        }
        GameManager._instance = this;

        this.setupEventListeners();
    }

    onDestroy() {
        this.removeEventListeners();
        if (GameManager._instance === this) {
            GameManager._instance = null;
        }
        EventBus.getInstance().clear();
    }

    static getInstance(): GameManager | null {
        return GameManager._instance;
    }

    private setupEventListeners(): void {
        EventBus.getInstance().on(GameEvent.LEVEL_START, this.onLevelStart.bind(this));
        EventBus.getInstance().on(GameEvent.LEVEL_COMPLETE, this.onLevelComplete.bind(this));
        EventBus.getInstance().on(GameEvent.LEVEL_FAILED, this.onLevelFailed.bind(this));
        EventBus.getInstance().on(GameEvent.HOTSPOT_CLICKED, this.onHotspotClicked.bind(this));
        EventBus.getInstance().on(GameEvent.TYPE_SELECTED, this.onTypeSelected.bind(this));
    }

    private removeEventListeners(): void {
        EventBus.getInstance().off(GameEvent.LEVEL_START, this.onLevelStart.bind(this));
        EventBus.getInstance().off(GameEvent.LEVEL_COMPLETE, this.onLevelComplete.bind(this));
        EventBus.getInstance().off(GameEvent.LEVEL_FAILED, this.onLevelFailed.bind(this));
        EventBus.getInstance().off(GameEvent.HOTSPOT_CLICKED, this.onHotspotClicked.bind(this));
        EventBus.getInstance().off(GameEvent.TYPE_SELECTED, this.onTypeSelected.bind(this));
    }

    startGame(levelIndex: number = 0): void {
        const levelManager = LevelManager.getInstance();
        if (!levelManager) {
            console.error("LevelManager not found");
            return;
        }

        const scoreManager = ScoreManager.getInstance();
        const timerManager = TimerManager.getInstance();
        const uiManager = UIManager.getInstance();

        if (scoreManager) scoreManager.reset();
        if (timerManager) timerManager.reset();
        if (uiManager) uiManager.hideAllPopups();

        if (levelManager.loadLevel(levelIndex)) {
            this._isPlaying = true;

            const level = levelManager.currentLevel;
            if (level) {
                if (timerManager) {
                    timerManager.setTimer(level.timeLimit, this.onTimeUp.bind(this));
                    timerManager.start();
                }

                if (uiManager) {
                    uiManager.updateProgress(0, level.hotspots.length);
                }
            }

            director.loadScene(this.gameSceneName, () => {
                this.initializeGameScene();
            });
        }
    }

    private initializeGameScene(): void {
        setTimeout(() => {
            const levelManager = LevelManager.getInstance();
            const timerManager = TimerManager.getInstance();
            const uiManager = UIManager.getInstance();
            const hotspotSystem = HotspotSystem.getInstance();

            if (levelManager?.currentLevel) {
                const level = levelManager.currentLevel;

                if (timerManager) {
                    timerManager.setTimer(level.timeLimit, this.onTimeUp.bind(this));
                    timerManager.start();
                }

                if (hotspotSystem) {
                    hotspotSystem.clearHotspots();
                    hotspotSystem.createHotspots(level.hotspots);
                }

                if (uiManager) {
                    uiManager.updateProgress(0, level.hotspots.length);
                }
            }
        }, 100);
    }

    pauseGame(): void {
        if (!this._isPlaying) return;

        const timerManager = TimerManager.getInstance();
        if (timerManager) {
            timerManager.pause();
        }
    }

    resumeGame(): void {
        if (!this._isPlaying) return;

        const timerManager = TimerManager.getInstance();
        if (timerManager) {
            timerManager.resume();
        }
    }

    restartLevel(): void {
        const levelManager = LevelManager.getInstance();
        if (levelManager) {
            this.startGame(levelManager.currentLevelIndex);
        }
    }

    exitToMenu(): void {
        this._isPlaying = false;

        const timerManager = TimerManager.getInstance();
        const scoreManager = ScoreManager.getInstance();

        if (timerManager) timerManager.stop();
        if (scoreManager) scoreManager.reset();

        director.loadScene("MainScene");
    }

    showRectificationList(): void {
        director.loadScene(this.resultSceneName as string);
    }

    goToNextLevel(): void {
        const levelManager = LevelManager.getInstance();
        if (levelManager?.hasNextLevel()) {
            this.startGame(levelManager.getNextLevelIndex());
        } else {
            this.exitToMenu();
        }
    }

    private onLevelStart(level: any): void {
        this._isPlaying = true;
    }

    private onLevelComplete(data: any): void {
        this._isPlaying = false;

        const timerManager = TimerManager.getInstance();
        if (timerManager) timerManager.stop();

        const uiManager = UIManager.getInstance();
        if (uiManager) {
            const timeUsed = (timerManager?.initialTime || 0) - (timerManager?.timeRemaining || 0);
            const score = ScoreManager.getInstance()?.score || 0;
            uiManager.showCompletePopup(score, timeUsed, data.foundCount, data.totalCount);
        }
    }

    private onLevelFailed(): void {
        this._isPlaying = false;

        const uiManager = UIManager.getInstance();
        if (uiManager) {
            uiManager.hideAllPopups();
        }
    }

    private onHotspotClicked(data: any): void {
        const levelManager = LevelManager.getInstance();
        const scoreManager = ScoreManager.getInstance();
        const uiManager = UIManager.getInstance();

        if (!levelManager || !scoreManager) return;

        if (levelManager.checkHotspotFound(data.hotspotId)) {
            return;
        }

        if (!levelManager.checkSequentialOrder(data.hotspotId)) {
            this.showOrderWarning();
            return;
        }

        if (uiManager) {
            uiManager.showViolationPopup(data.hotspotId);
        }
    }

    private onTypeSelected(violationType: ViolationType): void {
        const levelManager = LevelManager.getInstance();
        const scoreManager = ScoreManager.getInstance();
        const timerManager = TimerManager.getInstance();
        const uiManager = UIManager.getInstance();

        if (!levelManager || !scoreManager) return;

        const hotspotId = uiManager?.getCurrentHotspotId();
        if (!hotspotId) return;

        const hotspot = levelManager.getHotspots().find(h => h.id === hotspotId);
        if (!hotspot) return;

        uiManager?.hideViolationPopup();

        const isCorrectType = hotspot.violationType === violationType;

        scoreManager.recordViolation(
            hotspotId,
            hotspot.violationType,
            hotspot.description,
            isCorrectType
        );

        if (isCorrectType) {
            scoreManager.addScoreForHotspot();
            scoreManager.addScoreForCorrectType();
            levelManager.markHotspotAsFound(hotspotId);

            const progress = levelManager.getProgress();
            if (uiManager) {
                uiManager.updateProgress(progress.found, progress.total);
            }

            levelManager.checkLevelComplete();
        } else {
            scoreManager.resetCombo();
            if (timerManager) {
                timerManager.deductTime(GameConfig.TIME_PENALTY);
            }
            EventBus.getInstance().emit(GameEvent.WRONG_CLICK);
        }
    }

    private onTimeUp(): void {
        this._isPlaying = false;
        EventBus.getInstance().emit(GameEvent.LEVEL_FAILED);
    }

    private showOrderWarning(): void {
        console.warn("请按正确顺序点击相邻违规区域");
    }

    get isPlaying(): boolean {
        return this._isPlaying;
    }
}
