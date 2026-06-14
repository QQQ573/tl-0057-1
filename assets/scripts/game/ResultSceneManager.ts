import { _decorator, Component, Node, Label, ScrollView, Prefab, instantiate } from "cc";
import { LevelManager } from "../game/LevelManager";
import { ScoreManager } from "../game/ScoreManager";
import { ViolationType } from "../core/Types";

const { ccclass, property } = _decorator;

@ccclass("ResultSceneManager")
export class ResultSceneManager extends Component {
    @property(Node)
    violationListContainer: Node | null = null;

    @property(ScrollView)
    scrollView: ScrollView | null = null;

    @property(Prefab)
    violationItemPrefab: Prefab | null = null;

    @property(Label)
    titleLabel: Label | null = null;

    @property(Label)
    restaurantNameLabel: Label | null = null;

    @property(Label)
    dateLabel: Label | null = null;

    start() {
        this.loadResults();
    }

    private loadResults(): void {
        const levelManager = LevelManager.getInstance();
        const scoreManager = ScoreManager.getInstance();

        if (!levelManager || !scoreManager) {
            console.error("Managers not found");
            return;
        }

        if (this.titleLabel) {
            const template = levelManager.getRectificationTemplate();
            this.titleLabel.string = template?.title || "食品安全隐患整改清单";
        }

        if (this.dateLabel) {
            const now = new Date();
            this.dateLabel.string = `${now.getFullYear()}年${now.getMonth() + 1}月${now.getDate()}日`;
        }

        if (this.restaurantNameLabel) {
            this.restaurantNameLabel.string = "华莱士 XX 店";
        }

        this.populateViolationList(scoreManager.foundViolations);
    }

    private populateViolationList(violations: any[]): void {
        if (!this.violationListContainer || !this.violationItemPrefab) return;

        violations.forEach((violation, index) => {
            const item = instantiate(this.violationItemPrefab);
            item.setParent(this.violationListContainer);

            const indexLabel = item.find("IndexLabel");
            if (indexLabel) {
                const label = indexLabel.getComponent(Label);
                if (label) label.string = `${index + 1}`;
            }

            const descLabel = item.find("DescriptionLabel");
            if (descLabel) {
                const label = descLabel.getComponent(Label);
                if (label) label.string = violation.description;
            }

            const typeLabel = item.find("TypeLabel");
            if (typeLabel) {
                const label = typeLabel.getComponent(Label);
                if (label) label.string = this.getViolationTypeName(violation.type);
            }
        });
    }

    private getViolationTypeName(type: ViolationType): string {
        switch (type) {
            case ViolationType.CROSS_CONTAMINATION:
                return "交叉污染";
            case ViolationType.TEMPERATURE:
                return "温度失控";
            case ViolationType.CLEANING:
                return "清洁缺失";
            case ViolationType.PEST:
                return "虫害风险";
            default:
                return "未知";
        }
    }

    goToMenu(): void {
        director.loadScene("MainScene");
    }

    shareResult(): void {
        console.log("分享功能待实现");
    }

    printResult(): void {
        window.print();
    }
}

import { director } from "cc";
