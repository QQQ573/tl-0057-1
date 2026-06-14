import { _decorator, Component, Button, Label, Sprite, Color } from "cc";
import { EventBus, GameEvent } from "../core/EventBus";
import { ViolationType } from "../core/Types";
import { GameConfig } from "../core/GameConfig";

const { ccclass, property } = _decorator;

@ccclass("ViolationButton")
export class ViolationButton extends Component {
    @property(Label)
    label: Label | null = null;

    @property(Sprite)
    iconSprite: Sprite | null = null;

    @property(Button)
    button: Button | null = null;

    private _violationType: ViolationType = ViolationType.CLEANING;

    start() {
        if (this.button) {
            this.button.node.on(Button.EventType.CLICK, this.onClick, this);
        }
    }

    onDestroy() {
        if (this.button) {
            this.button.node.off(Button.EventType.CLICK, this.onClick, this);
        }
    }

    setViolationType(type: ViolationType, name: string): void {
        this._violationType = type;

        if (this.label) {
            this.label.string = name;
        }

        const color = this.getViolationColor(type);
        if (this.button && this.button.target) {
            this.button.target.getComponent(Sprite)!.color = color;
        }
    }

    private getViolationColor(type: ViolationType): Color {
        switch (type) {
            case ViolationType.CROSS_CONTAMINATION:
                return GameConfig.COLORS.CROSS_CONTAMINATION;
            case ViolationType.TEMPERATURE:
                return GameConfig.COLORS.TEMPERATURE;
            case ViolationType.CLEANING:
                return GameConfig.COLORS.CLEANING;
            case ViolationType.PEST:
                return GameConfig.COLORS.PEST;
            default:
                return GameConfig.COLORS.TEXT;
        }
    }

    private onClick(): void {
        EventBus.getInstance().emit(GameEvent.TYPE_SELECTED, this._violationType);
    }
}
