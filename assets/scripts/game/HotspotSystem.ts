import { _decorator, Component, Node, Sprite, Color, tween, UIOpacity } from "cc";
import { Vec2 } from "cc";
import { EventBus, GameEvent } from "../core/EventBus";
import { HotspotConfig, HotspotUtils, ViolationType } from "../core/Types";

const { ccclass, property } = _decorator;

@ccclass("HotspotSystem")
export class HotspotSystem extends Component {
    private static _instance: HotspotSystem | null = null;

    @property(Node)
    hotspotContainer: Node | null = null;

    private _hotspots: Map<string, Node> = new Map();
    private _hotspotConfigs: Map<string, HotspotConfig> = new Map();
    private _highlightNode: Node | null = null;

    onLoad() {
        if (HotspotSystem._instance) {
            this.destroy();
            return;
        }
        HotspotSystem._instance = this;

        EventBus.getInstance().on(GameEvent.LEVEL_START, this.onLevelStart.bind(this));
        EventBus.getInstance().on(GameEvent.HOTSPOT_FOUND, this.onHotspotFound.bind(this));
    }

    onDestroy() {
        EventBus.getInstance().off(GameEvent.LEVEL_START, this.onLevelStart.bind(this));
        EventBus.getInstance().off(GameEvent.HOTSPOT_FOUND, this.onHotspotFound.bind(this));
        if (HotspotSystem._instance === this) {
            HotspotSystem._instance = null;
        }
    }

    static getInstance(): HotspotSystem | null {
        return HotspotSystem._instance;
    }

    private onLevelStart(level: any): void {
        this.clearHotspots();
        this.createHotspots(level.hotspots);
    }

    private onHotspotFound(data: any): void {
        const node = this._hotspots.get(data.hotspotId);
        if (node) {
            this.playFoundAnimation(node);
        }
    }

    clearHotspots(): void {
        if (this.hotspotContainer) {
            this.hotspotContainer.removeAllChildren();
        }
        this._hotspots.clear();
        this._hotspotConfigs.clear();
    }

    createHotspots(hotspots: HotspotConfig[]): void {
        hotspots.forEach(config => {
            const node = this.createHotspotNode(config);
            this._hotspots.set(config.id, node);
            this._hotspotConfigs.set(config.id, config);

            if (this.hotspotContainer) {
                this.hotspotContainer.addChild(node);
            }
        });
    }

    private createHotspotNode(config: HotspotConfig): Node {
        const node = new Node(`Hotspot_${config.id}`);
        node.setPosition(config.center[0], config.center[1]);
        node.setRotationFromEuler(0, 0, config.rotation);
        node.setScale(config.size[0] / 100, config.size[1] / 100);

        const sprite = node.addComponent(Sprite);
        sprite.sizeMode = 0;

        const color = this.getViolationColor(config.violationType);
        sprite.color = new Color(color.r, color.g, color.b, 0);

        const opacity = node.addComponent(UIOpacity);
        opacity.opacity = 0;

        node.addComponent(HotspotClickHandler);

        return node;
    }

    private getViolationColor(type: ViolationType): Color {
        switch (type) {
            case ViolationType.CROSS_CONTAMINATION:
                return new Color(229, 57, 53);
            case ViolationType.TEMPERATURE:
                return new Color(251, 140, 0);
            case ViolationType.CLEANING:
                return new Color(142, 36, 170);
            case ViolationType.PEST:
                return new Color(109, 76, 65);
            default:
                return new Color(255, 255, 255);
        }
    }

    checkPointInHotspots(point: Vec2): HotspotConfig | null {
        for (const [id, config] of this._hotspotConfigs) {
            if (HotspotUtils.checkPointInHotspot(point, config)) {
                return config;
            }
        }
        return null;
    }

    private playFoundAnimation(node: Node): void {
        const sprite = node.getComponent(Sprite);
        if (!sprite) return;

        const targetColor = sprite.color.clone();
        sprite.color = new Color(targetColor.r, targetColor.g, targetColor.b, 150);

        const opacity = node.getComponent(UIOpacity);
        if (opacity) {
            tween(opacity)
                .to(0.3, { opacity: 200 })
                .to(0.2, { opacity: 100 })
                .to(0.2, { opacity: 200 })
                .repeat(2)
                .to(0.5, { opacity: 150 })
                .start();
        }

        tween(node)
            .to(0.2, { scale: node.scale.clone().multiplyScalar(1.2) })
            .to(0.2, { scale: node.scale.clone().multiplyScalar(1.0) })
            .start();
    }

    getHotspotNode(hotspotId: string): Node | undefined {
        return this._hotspots.get(hotspotId);
    }

    highlightHotspot(hotspotId: string): void {
        const node = this._hotspots.get(hotspotId);
        if (node) {
            const opacity = node.getComponent(UIOpacity);
            if (opacity) {
                tween(opacity)
                    .to(0.2, { opacity: 255 })
                    .start();
            }
        }
    }
}

@ccclass("HotspotClickHandler")
class HotspotClickHandler extends Component {
    start() {
        this.node.on(Node.EventType.TOUCH_END, this.onClick, this);
    }

    onDestroy() {
        this.node.off(Node.EventType.TOUCH_END, this.onClick, this);
    }

    private onClick(): void {
        const pos = this.node.position.clone();
        const worldPos = this.node.parent?.convertToWorldSpaceAR(pos) || pos;
        EventBus.getInstance().emit(GameEvent.HOTSPOT_CLICKED, {
            hotspotId: this.node.name.replace('Hotspot_', ''),
            worldPosition: worldPos
        });
    }
}
