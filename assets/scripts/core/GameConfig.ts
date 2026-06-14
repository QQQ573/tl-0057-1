import { Color } from "cc";

export const GameConfig = {
    SCORE_CORRECT_HOTSPOT: 100,
    SCORE_CORRECT_TYPE: 50,
    SCORE_COMBO_BONUS: 10,
    TIME_PENALTY: 5,
    COMBO_RESET_DELAY: 3000,
    WARNING_TIME_THRESHOLD: 20,

    SCALES: {
        MIN: 0.5,
        MAX: 3.0,
        DEFAULT: 1.0,
        ZOOM_STEP: 0.1
    },

    COLORS: {
        PRIMARY: new Color(26, 35, 126),
        ACCENT: new Color(255, 214, 0),
        BACKGROUND: new Color(250, 250, 250),
        TEXT: new Color(33, 33, 33),
        CROSS_CONTAMINATION: new Color(229, 57, 53),
        TEMPERATURE: new Color(251, 140, 0),
        CLEANING: new Color(142, 36, 170),
        PEST: new Color(109, 76, 65),
        SUCCESS: new Color(76, 175, 80),
        ERROR: new Color(244, 67, 54)
    },

    ANIMATION: {
        POPUP_DURATION: 0.3,
        HIGHLIGHT_DURATION: 0.5,
        SHAKE_DURATION: 0.3,
        SCORE_FLOAT_DURATION: 1.0
    }
};
