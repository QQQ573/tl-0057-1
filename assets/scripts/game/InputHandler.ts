import { _decorator, Component, Node, Vec2, EventTouch, Touch } from "cc";
import { EventBus, GameEvent } from "../core/EventBus";
import { GameConfig } from "../core/GameConfig";

const { ccclass, property } = _decorator;

@ccclass("InputHandler")
export class InputHandler extends Component {
    private static _instance: InputHandler | null = null;

    @property(Node)
    targetNode: Node | null = null;

    private _minScale = GameConfig.SCALES.MIN;
    private _maxScale = GameConfig.SCALES.MAX;
    private _currentScale = GameConfig.SCALES.DEFAULT;

    private _isPinching = false;
    private _initialDistance = 0;
    private _initialScale = 1;

    private _lastTouchCount = 0;
    private _lastTapTime = 0;
    private _doubleTapDelay = 300;

    onLoad() {
        if (InputHandler._instance) {
            this.destroy();
            return;
        }
        InputHandler._instance = this;
    }

    onDestroy() {
        if (InputHandler._instance === this) {
            InputHandler._instance = null;
        }
        this.removeEventListeners();
    }

    static getInstance(): InputHandler | null {
        return InputHandler._instance;
    }

    get currentScale(): number {
        return this._currentScale;
    }

    get isPinching(): boolean {
        return this._isPinching;
    }

    start() {
        this.setupEventListeners();
    }

    private setupEventListeners(): void {
        this.node.on(Node.EventType.TOUCH_START, this.onTouchStart, this);
        this.node.on(Node.EventType.TOUCH_MOVE, this.onTouchMove, this);
        this.node.on(Node.EventType.TOUCH_END, this.onTouchEnd, this);
        this.node.on(Node.EventType.MOUSE_WHEEL, this.onMouseWheel, this);
    }

    private removeEventListeners(): void {
        this.node.off(Node.EventType.TOUCH_START, this.onTouchStart, this);
        this.node.off(Node.EventType.TOUCH_MOVE, this.onTouchMove, this);
        this.node.off(Node.EventType.TOUCH_END, this.onTouchEnd, this);
        this.node.off(Node.EventType.MOUSE_WHEEL, this.onMouseWheel, this);
    }

    private onTouchStart(event: EventTouch): void {
        const touches = event.getAllTouches();

        if (touches.length === 2) {
            this._isPinching = true;
            this._initialDistance = this.getDistance(touches[0], touches[1]);
            this._initialScale = this._currentScale;
        } else if (touches.length === 1) {
            const now = Date.now();
            if (now - this._lastTapTime < this._doubleTapDelay) {
                this.resetZoom();
            }
            this._lastTapTime = now;
        }

        this._lastTouchCount = touches.length;
    }

    private onTouchMove(event: EventTouch): void {
        const touches = event.getAllTouches();

        if (this._isPinching && touches.length === 2) {
            const currentDistance = this.getDistance(touches[0], touches[1]);
            const scaleFactor = currentDistance / this._initialDistance;
            let newScale = this._initialScale * scaleFactor;

            newScale = Math.max(this._minScale, Math.min(this._maxScale, newScale));

            this.applyScale(newScale);
            EventBus.getInstance().emit(GameEvent.ZOOM_CHANGED, this._currentScale);
        }
    }

    private onTouchEnd(event: EventTouch): void {
        const touches = event.getAllTouches();

        if (touches.length < 2) {
            this._isPinching = false;
        }

        this._lastTouchCount = touches.length;
    }

    private onMouseWheel(event: any): void {
        const delta = event.getScrollY();
        let newScale = this._currentScale + delta * GameConfig.SCALES.ZOOM_STEP * 0.01;

        newScale = Math.max(this._minScale, Math.min(this._maxScale, newScale));

        this.applyScale(newScale);
        EventBus.getInstance().emit(GameEvent.ZOOM_CHANGED, this._currentScale);
    }

    private getDistance(touch1: Touch, touch2: Touch): number {
        const p1 = touch1.getLocation();
        const p2 = touch2.getLocation();
        const dx = p2.x - p1.x;
        const dy = p2.y - p1.y;
        return Math.sqrt(dx * dx + dy * dy);
    }

    private applyScale(scale: number): void {
        this._currentScale = scale;
        if (this.targetNode) {
            this.targetNode.setScale(scale, scale);
        }
    }

    zoomIn(): void {
        let newScale = this._currentScale + GameConfig.SCALES.ZOOM_STEP;
        newScale = Math.min(this._maxScale, newScale);
        this.applyScale(newScale);
        EventBus.getInstance().emit(GameEvent.ZOOM_CHANGED, this._currentScale);
    }

    zoomOut(): void {
        let newScale = this._currentScale - GameConfig.SCALES.ZOOM_STEP;
        newScale = Math.max(this._minScale, newScale);
        this.applyScale(newScale);
        EventBus.getInstance().emit(GameEvent.ZOOM_CHANGED, this._currentScale);
    }

    resetZoom(): void {
        this.applyScale(GameConfig.SCALES.DEFAULT);
        EventBus.getInstance().emit(GameEvent.ZOOM_CHANGED, this._currentScale);
    }

    setScaleLimits(min: number, max: number): void {
        this._minScale = min;
        this._maxScale = max;
    }

    getScalePercent(): number {
        const range = this._maxScale - this._minScale;
        const offset = this._currentScale - this._minScale;
        return Math.round((offset / range) * 100);
    }
}
