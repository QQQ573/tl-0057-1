import { _decorator, Component, Node, Label, Button, Sprite, Color } from "cc";
import { tween } from "cc";
import { EventBus, GameEvent } from "../core/EventBus";
import { GameConfig } from "../core/GameConfig";
import { ViolationType } from "../core/Types";

const { ccclass, property } = _decorator;

@ccclass("UIManager")
export class UIManager extends Component {
    private static _instance: UIManager | null = null;

    @property(Label)
    scoreLabel: Label | null = null;

    @property(Label)
    timerLabel: Label | null = null;

    @property(Label)
    comboLabel: Label | null = null;

    @property(Label)
    progressLabel: Label | null = null;

    @property(Node)
    violationPopup: Node | null = null;

    @property(Node)
    pausePopup: Node | null = null;

    @property(Node)
    completePopup: Node | null = null;

    @property(Node)
    popupContainer: Node | null = null;

    private _currentHotspotId: string | null = null;
    private _scoreAnimating: boolean = false;

    onLoad() {
        if (UIManager._instance) {
            this.destroy();
            return;
        }
        UIManager._instance = this;

        this.setupEventListeners();
        this.hideAllPopups();
    }

    onDestroy() {
        this.removeEventListeners();
        if (UIManager._instance === this) {
            UIManager._instance = null;
        }
    }

    static getInstance(): UIManager | null {
        return UIManager._instance;
    }

    private setupEventListeners(): void {
        EventBus.getInstance().on(GameEvent.SCORE_CHANGED, this.onScoreChanged.bind(this));
        EventBus.getInstance().on(GameEvent.TIME_CHANGED, this.onTimeChanged.bind(this));
        EventBus.getInstance().on(GameEvent.COMBO_CHANGED, this.onComboChanged.bind(this));
        EventBus.getInstance().on(GameEvent.HOTSPOT_FOUND, this.onHotspotFound.bind(this));
        EventBus.getInstance().on(GameEvent.WRONG_CLICK, this.onWrongClick.bind(this));
        EventBus.getInstance().on(GameEvent.LEVEL_COMPLETE, this.onLevelComplete.bind(this));
        EventBus.getInstance().on(GameEvent.GAME_PAUSED, this.onGamePaused.bind(this));
        EventBus.getInstance().on(GameEvent.GAME_RESUMED, this.onGameResumed.bind(this));
    }

    private removeEventListeners(): void {
        EventBus.getInstance().off(GameEvent.SCORE_CHANGED, this.onScoreChanged.bind(this));
        EventBus.getInstance().off(GameEvent.TIME_CHANGED, this.onTimeChanged.bind(this));
        EventBus.getInstance().off(GameEvent.COMBO_CHANGED, this.onComboChanged.bind(this));
        EventBus.getInstance().off(GameEvent.HOTSPOT_FOUND, this.onHotspotFound.bind(this));
        EventBus.getInstance().off(GameEvent.WRONG_CLICK, this.onWrongClick.bind(this));
        EventBus.getInstance().off(GameEvent.LEVEL_COMPLETE, this.onLevelComplete.bind(this));
        EventBus.getInstance().off(GameEvent.GAME_PAUSED, this.onGamePaused.bind(this));
        EventBus.getInstance().off(GameEvent.GAME_RESUMED, this.onGameResumed.bind(this));
    }

    hideAllPopups(): void {
        if (this.violationPopup) this.violationPopup.active = false;
        if (this.pausePopup) this.pausePopup.active = false;
        if (this.completePopup) this.completePopup.active = false;
    }

    showViolationPopup(hotspotId: string): void {
        this._currentHotspotId = hotspotId;
        if (this.violationPopup) {
            this.violationPopup.active = true;
            this.animatePopupIn(this.violationPopup);
        }
    }

    hideViolationPopup(): void {
        if (this.violationPopup) {
            this.animatePopupOut(this.violationPopup, () => {
                this.violationPopup!.active = false;
            });
        }
        this._currentHotspotId = null;
    }

    getCurrentHotspotId(): string | null {
        return this._currentHotspotId;
    }

    private animatePopupIn(popup: Node): void {
        popup.setScale(0.5, 0.5);
        tween(popup)
            .to(GameConfig.ANIMATION.POPUP_DURATION, { scale: new Vec3(1, 1, 1) }, { easing: 'backOut' })
            .start();
    }

    private animatePopupOut(popup: Node, onComplete: () => void): void {
        tween(popup)
            .to(GameConfig.ANIMATION.POPUP_DURATION, { scale: new Vec3(0, 0, 1) }, { easing: 'backIn' })
            .call(onComplete)
            .start();
    }

    showPausePopup(): void {
        if (this.pausePopup) {
            this.pausePopup.active = true;
            this.animatePopupIn(this.pausePopup);
        }
    }

    hidePausePopup(): void {
        if (this.pausePopup) {
            this.animatePopupOut(this.pausePopup, () => {
                this.pausePopup!.active = false;
            });
        }
    }

    showCompletePopup(score: number, time: number, found: number, total: number): void {
        if (this.completePopup) {
            this.completePopup.active = true;

            const scoreDisplay = this.completePopup.find("ScoreDisplay");
            if (scoreDisplay) {
                const label = scoreDisplay.getComponent(Label);
                if (label) label.string = `${score}`;
            }

            const timeDisplay = this.completePopup.find("TimeDisplay");
            if (timeDisplay) {
                const label = timeDisplay.getComponent(Label);
                if (label) {
                    const mins = Math.floor(time / 60);
                    const secs = time % 60;
                    label.string = `用时: ${mins}:${secs.toString().padStart(2, '0')}`;
                }
            }

            this.animatePopupIn(this.completePopup);
        }
    }

    hideCompletePopup(): void {
        if (this.completePopup) {
            this.animatePopupOut(this.completePopup, () => {
                this.completePopup!.active = false;
            });
        }
    }

    updateScore(score: number): void {
        if (this.scoreLabel) {
            this.scoreLabel.string = `${score}`;
        }
    }

    updateTimer(time: number): void {
        if (this.timerLabel) {
            const mins = Math.floor(time / 60);
            const secs = time % 60;
            this.timerLabel.string = `${mins}:${secs.toString().padStart(2, '0')}`;

            if (time <= GameConfig.WARNING_TIME_THRESHOLD && time > 0) {
                this.timerLabel.color = GameConfig.COLORS.ERROR;
                this.flashTimer();
            } else {
                this.timerLabel.color = GameConfig.COLORS.TEXT;
            }
        }
    }

    updateCombo(combo: number): void {
        if (this.comboLabel) {
            if (combo > 1) {
                this.comboLabel.string = `🔥 连击 x${combo}`;
                this.comboLabel.node.active = true;
            } else {
                this.comboLabel.node.active = false;
            }
        }
    }

    updateProgress(found: number, total: number): void {
        if (this.progressLabel) {
            this.progressLabel.string = `已发现: ${found}/${total}`;
        }
    }

    private onScoreChanged(score: number): void {
        this.updateScore(score);
        this.animateScoreChange();
    }

    private onTimeChanged(time: number): void {
        this.updateTimer(time);
    }

    private onComboChanged(combo: number): void {
        this.updateCombo(combo);
    }

    private onHotspotFound(data: any): void {
        if (data.foundAt) {
            this.showScorePopup(`+${GameConfig.SCORE_CORRECT_HOTSPOT + GameConfig.SCORE_CORRECT_TYPE}`);
        }
    }

    private onWrongClick(data: any): void {
        this.shakeScreen();
    }

    private onLevelComplete(data: any): void {
        const scoreManager = this.findAnyComponent("ScoreManager");
        const timerManager = this.findAnyComponent("TimerManager");

        const score = scoreManager ? (scoreManager as any).score : 0;
        const time = timerManager ? (timerManager as any).timeRemaining : 0;

        this.showCompletePopup(score, (timerManager as any)?.initialTime - time || 0, data.foundCount, data.totalCount);
    }

    private onGamePaused(): void {
        this.showPausePopup();
    }

    private onGameResumed(): void {
        this.hidePausePopup();
    }

    private animateScoreChange(): void {
        if (this._scoreAnimating || !this.scoreLabel) return;
        this._scoreAnimating = true;

        tween(this.scoreLabel.node)
            .to(0.1, { scale: new Vec3(1.2, 1.2, 1) })
            .to(0.1, { scale: new Vec3(1, 1, 1) })
            .call(() => { this._scoreAnimating = false; })
            .start();
    }

    private flashTimer(): void {
        if (!this.timerLabel) return;

        tween(this.timerLabel.node)
            .to(0.2, { opacity: 128 })
            .to(0.2, { opacity: 255 })
            .union()
            .repeatForever()
            .start();
    }

    private shakeScreen(): void {
        const canvas = this.node;
        const originalPos = canvas.position.clone();

        tween(canvas)
            .to(0.05, { position: new Vec3(originalPos.x + 10, originalPos.y, originalPos.z) })
            .to(0.05, { position: new Vec3(originalPos.x - 10, originalPos.y, originalPos.z) })
            .to(0.05, { position: new Vec3(originalPos.x + 5, originalPos.y, originalPos.z) })
            .to(0.05, { position: originalPos })
            .start();
    }

    private showScorePopup(text: string): void {
        const popupNode = new Node("ScorePopup");
        popupNode.setParent(this.node);
        popupNode.setPosition(0, 100);

        const label = popupNode.addComponent(Label);
        label.string = text;
        label.fontSize = 36;
        label.color = GameConfig.COLORS.ACCENT;

        tween(popupNode)
            .to(1, { position: new Vec3(0, 200), opacity: 0 })
            .call(() => popupNode.destroy())
            .start();
    }

    private findAnyComponent(name: string): any {
        return (this.node.parent as any)?.getComponentInChildren(name);
    }
}

class Vec3 {
    constructor(public x: number, public y: number, public z: number = 0) {}
    clone(): Vec3 {
        return new Vec3(this.x, this.y, this.z);
    }
}
