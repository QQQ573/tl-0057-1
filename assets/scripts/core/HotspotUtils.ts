import { Vec2 } from "cc";
import { HotspotConfig } from "./Types";

export class HotspotUtils {
    static pointInRotatedRect(
        point: Vec2,
        center: Vec2,
        size: Vec2,
        rotation: number
    ): boolean {
        const rad = (-rotation * Math.PI) / 180;
        const cos = Math.cos(rad);
        const sin = Math.sin(rad);

        const dx = point.x - center.x;
        const dy = point.y - center.y;

        const localX = dx * cos - dy * sin + center.x;
        const localY = dx * sin + dy * cos + center.y;

        const halfW = size.x / 2;
        const halfH = size.y / 2;

        return (
            localX >= center.x - halfW &&
            localX <= center.x + halfW &&
            localY >= center.y - halfH &&
            localY <= center.y + halfH
        );
    }

    static pointInRect(
        point: Vec2,
        center: Vec2,
        size: Vec2
    ): boolean {
        const halfW = size.x / 2;
        const halfH = size.y / 2;

        return (
            point.x >= center.x - halfW &&
            point.x <= center.x + halfW &&
            point.y >= center.y - halfH &&
            point.y <= center.y + halfH
        );
    }

    static pointInPolygon(
        point: Vec2,
        center: Vec2,
        points: [number, number][]
    ): boolean {
        const absolutePoints = points.map(p => new Vec2(
            center.x + p[0],
            center.y + p[1]
        ));

        let inside = false;
        const n = absolutePoints.length;

        for (let i = 0, j = n - 1; i < n; j = i++) {
            const xi = absolutePoints[i].x;
            const yi = absolutePoints[i].y;
            const xj = absolutePoints[j].x;
            const yj = absolutePoints[j].y;

            if (
                yi > point.y !== yj > point.y &&
                point.x < ((xj - xi) * (point.y - yi)) / (yj - yi) + xi
            ) {
                inside = !inside;
            }
        }

        return inside;
    }

    static checkPointInHotspot(
        point: Vec2,
        hotspot: HotspotConfig
    ): boolean {
        const center = new Vec2(hotspot.center[0], hotspot.center[1]);
        const size = new Vec2(hotspot.size[0], hotspot.size[1]);

        switch (hotspot.type) {
            case "rotated_rect":
                return this.pointInRotatedRect(point, center, size, hotspot.rotation);
            case "rect":
                return this.pointInRect(point, center, size);
            case "polygon":
                return hotspot.points
                    ? this.pointInPolygon(point, center, hotspot.points)
                    : false;
            default:
                return false;
        }
    }

    static getHotspotCorners(hotspot: HotspotConfig): Vec2[] {
        const center = new Vec2(hotspot.center[0], hotspot.center[1]);
        const halfW = hotspot.size[0] / 2;
        const halfH = hotspot.size[1] / 2;
        const rad = (hotspot.rotation * Math.PI) / 180;
        const cos = Math.cos(rad);
        const sin = Math.sin(rad);

        const corners = [
            new Vec2(-halfW, -halfH),
            new Vec2(halfW, -halfH),
            new Vec2(halfW, halfH),
            new Vec2(-halfW, halfH)
        ];

        return corners.map(c => new Vec2(
            center.x + c.x * cos - c.y * sin,
            center.y + c.x * sin + c.y * cos
        ));
    }
}
