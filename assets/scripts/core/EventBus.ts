export enum GameEvent {
    LEVEL_START = "level_start",
    LEVEL_COMPLETE = "level_complete",
    LEVEL_FAILED = "level_failed",
    HOTSPOT_CLICKED = "hotspot_clicked",
    HOTSPOT_FOUND = "hotspot_found",
    WRONG_CLICK = "wrong_click",
    TYPE_SELECTED = "type_selected",
    SCORE_CHANGED = "score_changed",
    TIME_CHANGED = "time_changed",
    COMBO_CHANGED = "combo_changed",
    GAME_PAUSED = "game_paused",
    GAME_RESUMED = "game_resumed",
    ZOOM_CHANGED = "zoom_changed"
}

type EventCallback = (data?: any) => void;

export class EventBus {
    private static instance: EventBus;
    private listeners: Map<GameEvent, EventCallback[]> = new Map();

    static getInstance(): EventBus {
        if (!EventBus.instance) {
            EventBus.instance = new EventBus();
        }
        return EventBus.instance;
    }

    on(event: GameEvent, callback: EventCallback): void {
        if (!this.listeners.has(event)) {
            this.listeners.set(event, []);
        }
        this.listeners.get(event)!.push(callback);
    }

    off(event: GameEvent, callback: EventCallback): void {
        const callbacks = this.listeners.get(event);
        if (callbacks) {
            const index = callbacks.indexOf(callback);
            if (index > -1) {
                callbacks.splice(index, 1);
            }
        }
    }

    emit(event: GameEvent, data?: any): void {
        const callbacks = this.listeners.get(event);
        if (callbacks) {
            callbacks.forEach(callback => callback(data));
        }
    }

    clear(): void {
        this.listeners.clear();
    }
}
